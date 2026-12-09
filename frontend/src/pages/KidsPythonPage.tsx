import { useEffect, useRef, useState } from 'react';
import { Music, Music2, Play, RotateCcw, Star } from 'lucide-react';
import { lessons } from '../data/kidsPythonLessons';

const progressKey = 'grk-kids-python-foundations-v1';
const stars = [
  [5, 84], [16, 19], [25, 60], [38, 10], [49, 88],
  [59, 37], [71, 14], [82, 72], [91, 30], [97, 81],
];

export default function KidsPythonPage() {
  const [completed, setCompleted] = useState<number[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(progressKey) ?? '[]');
      return Array.isArray(saved)
        ? lessons.map((_, index) => index).filter(index => saved.includes(index))
        : [];
    } catch {
      return [];
    }
  });
  const [selected, setSelected] = useState(0);
  const [code, setCode] = useState(lessons[0].starter);
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState('');
  const [programInput, setProgramInput] = useState('');
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicMessage, setMusicMessage] = useState('');
  const audio = useRef<HTMLAudioElement>(null);
  const [running, setRunning] = useState(false);
  const worker = useRef<Worker | null>(null);
  const timeout = useRef<number | undefined>(undefined);
  const lesson = lessons[selected];

  useEffect(() => () => {
    window.clearTimeout(timeout.current);
    worker.current?.terminate();
  }, []);

  function chooseLesson(index: number) {
    setSelected(index);
    setCode(lessons[index].starter);
    setProgramInput(lessons[index].input ?? '');
    setOutput('');
    setStatus('');
  }

  async function toggleMusic() {
    const track = audio.current;
    if (!track) return;
    setMusicMessage('');
    if (!track.paused) {
      track.pause();
      return;
    }
    try {
      track.volume = 0.35;
      await track.play();
    } catch {
      setMusicMessage('Music could not play. You can still use the lessons.');
    }
  }

  function runCode() {
    setRunning(true);
    setOutput('');
    setStatus('Running Python. The first run can take a moment.');

    function finish(message: string) {
      window.clearTimeout(timeout.current);
      setRunning(false);
      setStatus(message);
    }

    function stop(message: string) {
      worker.current?.terminate();
      worker.current = null;
      finish(message);
    }

    try {
      const runner = worker.current ?? new Worker(import.meta.env.BASE_URL + 'kids-python-worker.js');
      worker.current = runner;
      runner.onmessage = ({ data }) => {
        setOutput([data.output, data.error].filter(Boolean).join('\n'));
        if (data.error) {
          finish('Python found an error. Read the output and try again.');
        } else if (lesson.input !== undefined || data.output.trim() === lesson.expected) {
          const next = completed.includes(selected) ? completed : [...completed, selected];
          setCompleted(next);
          try {
            localStorage.setItem(progressKey, JSON.stringify(next));
          } catch {
            // Progress is still available while this page is open.
          }
          finish(completed.includes(selected) ? 'Example complete!' : 'Example complete! You earned a star.');
        } else {
          finish('Compare your output with the example, or reset the code and run it again.');
        }
      };
      runner.onerror = () => stop('Python could not load. Check your connection and try again.');
      timeout.current = window.setTimeout(() => stop('The run took too long. Check your loop or try again.'), 30000);
      runner.postMessage({ code, input: programInput });
    } catch {
      stop('Python could not start in this browser.');
    }
  }

  return (
    <main className="min-h-screen bg-[#101428] px-4 pb-16 pt-28 text-slate-100 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="relative overflow-hidden rounded-3xl border border-indigo-700 bg-gradient-to-br from-indigo-900 via-violet-950 to-slate-950 p-6 sm:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {stars.map(([left, top], index) => (
              <Star key={left} size={index % 2 ? 10 : 15}
                className="absolute fill-amber-200 text-amber-200 opacity-30"
                style={{ left: left + '%', top: top + '%' }} />
            ))}
          </div>
          <div className="relative flex flex-wrap items-start justify-between gap-5">
            <div>
              <h1 className="text-4xl font-black tracking-tight text-violet-100 sm:text-5xl">Python for Kids</h1>
              <p className="mt-3 text-slate-200">Read one idea, run an example, and earn a star.</p>
            </div>
            <button type="button" aria-pressed={musicPlaying} onClick={toggleMusic}
              className="inline-flex items-center gap-2 rounded-full border border-violet-400 bg-indigo-950 px-4 py-2 font-semibold">
              {musicPlaying ? <Music2 size={17} aria-hidden="true" /> : <Music size={17} aria-hidden="true" />}
              Music {musicPlaying ? 'on' : 'off'}
            </button>
          </div>
          <audio ref={audio} loop preload="none" src={import.meta.env.BASE_URL + 'kids-python-music.wav'}
            onPlay={() => setMusicPlaying(true)} onPause={() => setMusicPlaying(false)} />
          {musicMessage && <p role="status" className="relative mt-3 text-sm text-amber-100">{musicMessage}</p>}
        </header>
        <div className="mt-8 grid gap-6 md:grid-cols-[15rem_minmax(0,1fr)]">
          <nav aria-label="Python lessons" className="rounded-2xl border border-indigo-900 bg-[#181e36] p-4">
            <p className="mb-2 flex items-center gap-2 font-semibold text-amber-200"><Star size={18} className="fill-current" aria-hidden="true" /> {completed.length} of {lessons.length} stars earned</p>
            <progress aria-label="Lesson progress" className="mb-5 w-full accent-violet-400" value={completed.length} max={lessons.length} />
            <ol className="space-y-2">
              {lessons.map((item, index) => (
                <li key={item.title}>
                  <button type="button" disabled={running} aria-current={selected === index ? 'step' : undefined}
                    onClick={() => chooseLesson(index)}
                    className={'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left ' + (selected === index ? 'bg-violet-300 font-bold text-indigo-950' : 'hover:bg-indigo-900')}>
                    {index + 1}. {item.title}
                    {completed.includes(index) && <Star size={16} className="shrink-0 fill-current" aria-label="Star earned" />}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <section aria-labelledby="python-lesson" className="min-w-0 rounded-2xl border border-indigo-900 bg-[#181e36] p-5 sm:p-7">
            <h2 id="python-lesson" className="text-2xl font-bold">{lesson.title}</h2>
            <p className="mt-2 text-slate-300">{lesson.explanation}</p>
            <p className="my-4 rounded-lg bg-indigo-950 p-3 text-violet-100">{lesson.input === undefined ? "Run the example and look for this output." : "With the sample input, you should see this output."}
              <code className="mt-2 block whitespace-pre-wrap text-amber-200">{lesson.expected}</code></p>
            <label htmlFor="python-editor" className="font-semibold">Your Python code</label>
            <textarea id="python-editor" spellCheck={false} autoCapitalize="off" value={code}
              onChange={event => setCode(event.target.value)} disabled={running}
              className="mt-2 block min-h-44 w-full resize-y rounded-lg border border-indigo-700 bg-slate-950 p-4 font-mono text-sm text-violet-100" />
            {lesson.input !== undefined && (
              <label className="mt-3 block font-semibold">
                Program input
                <input value={programInput} disabled={running} onChange={event => setProgramInput(event.target.value)}
                  className="mt-2 block w-full rounded-lg border border-indigo-700 bg-slate-950 p-3 font-mono" />
              </label>
            )}
            <div className="my-4 flex flex-wrap gap-3">
              <button type="button" disabled={running} onClick={runCode} className="inline-flex items-center gap-2 rounded-lg bg-lime-300 px-4 py-2 font-bold text-slate-950 disabled:opacity-50">
                <Play size={16} aria-hidden="true" /> Run code
              </button>
              <button type="button" disabled={running} onClick={() => chooseLesson(selected)} className="inline-flex items-center gap-2 rounded-lg border border-indigo-600 px-4 py-2">
                <RotateCcw size={16} aria-hidden="true" /> Reset code
              </button>
              {completed.includes(selected) && selected < lessons.length - 1 && (
                <button type="button" disabled={running} onClick={() => chooseLesson(selected + 1)} className="rounded-lg bg-violet-300 px-4 py-2 font-bold text-indigo-950">Next lesson</button>
              )}
            </div>
            <h3 className="font-semibold">Output</h3>
            <pre className="mt-2 min-h-16 whitespace-pre-wrap break-words rounded-lg bg-slate-950 p-3 text-sm">{output || 'Run your code to see what it prints.'}</pre>
            <p role="status" className="mt-3 text-lime-200">{status}</p>
          </section>
        </div>
      </div>
    </main>
  );
}
