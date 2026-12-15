import json
import os
import re
import resource
import subprocess
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory, TemporaryFile

MAX_BODY_BYTES = 32_768
LOCAL_HOST = "127.0.0.1"
HOST = os.environ.get("COMPILER_HOST", LOCAL_HOST)
OUTPUT_LIMIT = 16_384
ALLOWED_ORIGINS = set(os.environ.get(
    "COMPILER_ALLOWED_ORIGINS", "http://localhost:5173"
).split(","))


def limit_output():
    resource.setrlimit(resource.RLIMIT_FSIZE, (OUTPUT_LIMIT, OUTPUT_LIMIT))


class CompilerHandler(BaseHTTPRequestHandler):
    def send_json(self, status, data):
        payload = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Vary", "Origin")
        origin = self.headers.get("Origin")
        if origin in ALLOWED_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(payload)

    def do_OPTIONS(self):
        self.send_json(200, {})

    def do_POST(self):
        run = self.path == "/run" and HOST == LOCAL_HOST
        if self.path != "/compile" and not run:
            self.send_json(404, {"error": "Unknown endpoint."})
            return
        if run and (self.headers.get("Origin") not in ALLOWED_ORIGINS
                    or self.headers.get_content_type() != "application/json"):
            self.send_json(403, {"error": "Open the local Java Coding Pad to run code."})
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= MAX_BODY_BYTES:
                self.send_json(413, {"error": "Use a smaller Java source file."})
                return
            self.connection.settimeout(5)
            request = json.loads(self.rfile.read(size))
            source = request.get("source") if isinstance(request, dict) else None
            if not isinstance(source, str) or not source.strip():
                raise ValueError("Missing source")
            class_name = request.get("className", "Main")
            if not isinstance(class_name, str) or not re.fullmatch(r"[^\W\d][\w$]{0,119}|\$[\w$]{0,119}", class_name):
                self.send_json(400, {"error": "Enter a simple Java class name, such as Ravi."})
                return
            filename = class_name + ".java"
        except (ValueError, TimeoutError):
            self.send_json(400, {"error": "Enter Java source code first."})
            return

        try:
            with TemporaryDirectory() as directory:
                Path(directory, filename).write_text(source, encoding="utf-8")
                result = subprocess.run(
                    [
                        os.environ.get("JAVAC", "javac"), "-J-Xmx128m",
                        "--release", "8", "-encoding", "UTF-8", "-proc:none",
                        "-classpath", ".", "-sourcepath", ".", "-Xmaxerrs", "10",
                        filename,
                    ],
                    cwd=directory, capture_output=True, text=True,
                    errors="replace", timeout=8,
                )
                response = {
                    "success": result.returncode == 0,
                    "diagnostics": result.stderr[:12_000],
                }
                if run and response["success"]:
                    with TemporaryFile() as output:
                        try:
                            execution = subprocess.run(
                                [os.environ.get("JAVA", "java"), "-Xmx64m", "-cp", ".", class_name],
                                cwd=directory, stdin=subprocess.DEVNULL, stdout=output,
                                stderr=subprocess.STDOUT, timeout=3, preexec_fn=limit_output,
                            )
                            response["exitCode"] = execution.returncode
                        except subprocess.TimeoutExpired:
                            response["runtimeError"] = "Execution stopped after 3 seconds."
                        output.seek(0)
                        response["output"] = output.read(OUTPUT_LIMIT).decode("utf-8", errors="replace")
            self.send_json(200, response)
        except subprocess.TimeoutExpired:
            self.send_json(504, {"error": "Compilation timed out."})
        except OSError:
            self.send_json(503, {"error": "The Java compiler is unavailable."})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8081"))
    HTTPServer((HOST, port), CompilerHandler).serve_forever()
