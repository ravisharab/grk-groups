import { useId, useState } from 'react';
import type { InterviewQuestion } from '../../types/interview';

export default function JavaCodingPad({ question }: { question: InterviewQuestion }) {
  const editorId = useId();
  const storageKey = `grk-java-coding-draft-${question.id}`;
  const [draft, setDraft] = useState(() => {
    try {
      return localStorage.getItem(storageKey) ?? '';
    } catch {
      return '';
    }
  });
  const classStorageKey = storageKey + '-class-name';
  const [className, setClassName] = useState(() => {
    try {
      return localStorage.getItem(classStorageKey) ?? 'Main';
    } catch {
      return 'Main';
    }
  });
  const [compiling, setCompiling] = useState(false);
  const [compileOutput, setCompileOutput] = useState('');
  const compilerUrl = import.meta.env.VITE_JAVA_COMPILER_URL
    || (import.meta.env.DEV ? 'http://localhost:8081/compile' : '');

  async function submitCode(run = false) {
    const endpoint = run ? 'http://localhost:8081/run' : compilerUrl;
    if (!endpoint) {
      setCompileOutput('The Java compiler service is not configured.');
      return;
    }

    setCompiling(true);
    setCompileOutput('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: draft, className: className.trim() }),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (!response.ok) {
        setCompileOutput(result.error ?? 'The compiler service returned an error.');
      } else if (run && result.success) {
        const status = result.runtimeError ?? (
          result.exitCode === 0 ? 'Program output' : `Program exited with code ${result.exitCode}`
        );
        setCompileOutput([status, result.output || '(No output)'].join('\n'));
      } else {
        setCompileOutput(result.success
          ? ['Compiled successfully.', result.diagnostics].filter(Boolean).join('\n')
          : result.diagnostics || 'Compilation failed.');
      }
    } catch {
      setCompileOutput('Could not reach the Java compiler service.');
    } finally {
      setCompiling(false);
    }
  }

  const [saveFailed, setSaveFailed] = useState(false);
  const sampleInput = question.detailedAnswer.match(/^Sample input: (.*)$/m)?.[1];
  const expectedOutput = question.codeOutput
    ?? question.detailedAnswer.match(/^Expected output: (.*)$/m)?.[1];

  function saveDraft(value: string) {
    setDraft(value);
    setCompileOutput('');
    try {
      if (value) localStorage.setItem(storageKey, value);
      else localStorage.removeItem(storageKey);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  return (
    <article className="rounded-3xl border border-amber-400/25 bg-[#102747] p-4 sm:p-6">
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold text-amber-300">
        <span>{question.topic}</span>
        <span className="capitalize">{question.difficulty}</span>
      </div>
      <h2 className="mt-2 text-2xl font-bold text-white">{question.question}</h2>

      {(sampleInput !== undefined || expectedOutput !== undefined) && (
        <dl className="mt-4 grid gap-3 rounded-xl bg-[#06152f] p-4 sm:grid-cols-2">
          {sampleInput !== undefined && (
            <div className="min-w-0">
              <dt className="text-xs font-semibold text-slate-300">Sample input</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words font-mono text-sm">{sampleInput}</dd>
            </div>
          )}
          {expectedOutput !== undefined && (
            <div className="min-w-0">
              <dt className="text-xs font-semibold text-slate-300">Expected output</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words font-mono text-sm">{expectedOutput}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={editorId} className="font-bold">Java coding pad</label>
        <button type="button" disabled={!draft || compiling} onClick={() => {
          if (window.confirm('Clear your draft for this question?')) saveDraft('');
        }} className="rounded-lg px-3 py-2 text-sm text-amber-200 hover:bg-white/10 disabled:opacity-50">
          Clear draft
        </button>
      </div>
      <label className="mt-3 block text-sm font-semibold">
        Class name
        <input
          value={className}
          onChange={event => {
            const value = event.target.value;
            setClassName(value);
            setCompileOutput('');
            try {
              localStorage.setItem(classStorageKey, value);
            } catch {
              setSaveFailed(true);
            }
          }}
          readOnly={compiling}
          maxLength={120}
          autoCapitalize="off"
          spellCheck={false}
          className="ml-3 w-32 rounded-lg border border-slate-500 bg-slate-950 px-3 py-2 font-mono"
        />
      </label>
      <textarea
        id={editorId}
        value={draft}
        onChange={event => saveDraft(event.target.value)}
        readOnly={compiling}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        wrap="off"
        placeholder="Write your Java solution here…"
        className="mt-2 block min-h-72 w-full resize-y rounded-xl border border-slate-500 bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-100 focus-visible:outline-2 focus-visible:outline-amber-300"
      />
      <p role="status" className="mt-2 text-xs text-slate-300">
        {saveFailed ? 'Browser storage is unavailable. Copy your draft before leaving.' : 'Drafts save in this browser.'}
      </p>

      <div className="mt-4">
        <button type="button" disabled={!draft.trim() || !className.trim() || compiling} onClick={() => void submitCode()}
          aria-describedby={editorId + '-compile-help'}
          className="rounded-lg bg-amber-300 px-4 py-2 font-bold text-slate-950 disabled:opacity-50">
          {compiling ? 'Working…' : 'Compile'}
        </button>
        {import.meta.env.DEV && (
          <button type="button" disabled={!draft.trim() || !className.trim() || compiling} onClick={() => void submitCode(true)}
            className="ml-2 rounded-lg bg-emerald-300 px-4 py-2 font-bold text-slate-950 disabled:opacity-50">
            Run
          </button>
        )}
        <p id={editorId + '-compile-help'} className="mt-2 text-xs text-slate-300">
          Enter the name of your public class. To run it, include a main method in that class.
        </p>
        <div role="status" aria-live="polite">
          {compileOutput && <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-4 text-sm">{compileOutput}</pre>}
        </div>
      </div>

      <details className="mt-4 rounded-xl border border-amber-300/30 bg-[#06152f] p-4">
        <summary className="cursor-pointer font-bold text-amber-300">Show solution</summary>
        <div className="mt-4 whitespace-pre-wrap break-words font-mono text-sm leading-6 text-slate-100">
          {question.detailedAnswer}
        </div>
        {question.detailedAnswerTelugu && (
          <details className="mt-4 border-t border-slate-700 pt-3">
            <summary className="cursor-pointer font-semibold text-amber-200">Telugu explanation</summary>
            <div lang="te" className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-100">
              {question.detailedAnswerTelugu}
            </div>
          </details>
        )}
      </details>
    </article>
  );
}
