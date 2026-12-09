let runtime;

self.onmessage = async ({ data: { code, input } }) => {
  let output = '';
  try {
    if (!runtime) {
      const indexURL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
      importScripts(indexURL + 'pyodide.js');
      runtime = await self.loadPyodide({ indexURL });
    }
    const append = line => {
      if (output.length < 4000) output += line.slice(0, 4000 - output.length) + '\n';
    };
    runtime.setStdout({ batched: append });
    runtime.setStderr({ batched: append });
    const lines = input.split(/\r?\n/);
    runtime.setStdin({ stdin: () => lines.shift() ?? null });
    const globals = runtime.toPy({});
    try {
      const result = runtime.runPython(code, { globals });
      if (result && typeof result.destroy === 'function') result.destroy();
      self.postMessage({ output });
    } finally {
      globals.destroy();
    }
  } catch (error) {
    self.postMessage({ output, error: String(error).slice(-2500) });
  }
};
