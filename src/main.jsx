import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import problems from './problems.json';
import './style.css';

function App() {
  const [active, setActive] = useState(problems[0]);
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('All topics');
  const [difficulty, setDifficulty] = useState('All levels');
  const [code, setCode] = useState('def solution(*args):\n    return args\n');
  const [functionName, setFunctionName] = useState('solution');
  const [testArgs, setTestArgs] = useState('[]');
  const [expected, setExpected] = useState('');
  const [runResult, setRunResult] = useState(null);
  const [running, setRunning] = useState(false);
  const workerRef = useRef(null);
  const runIdRef = useRef(0);
  const timeoutRef = useRef(null);

  useEffect(() => () => {
    workerRef.current?.terminate();
    window.clearTimeout(timeoutRef.current);
  }, []);

  const topics = useMemo(() => ['All topics', ...new Set(problems.map((p) => p.topic))], []);
  const visible = useMemo(() => problems.filter((p) =>
    p.title.toLowerCase().includes(query.toLowerCase()) &&
    (topic === 'All topics' || p.topic === topic) &&
    (difficulty === 'All levels' || p.difficulty === difficulty)
  ), [query, topic, difficulty]);

  function choose(problem) {
    setActive(problem);
    setCode(`# ${problem.title}\ndef solution(*args):\n    # Implement your approach here.\n    return args\n`);
    setFunctionName('solution');
    setTestArgs('[]');
    setExpected('');
    setRunResult(null);
  }

  function runSolution() {
    let args;
    try {
      args = JSON.parse(testArgs);
      if (!Array.isArray(args)) throw new Error('Arguments must be a JSON array.');
    } catch (error) {
      setRunResult({ ok: false, error: error.message || 'Arguments must be valid JSON.' });
      return;
    }

    let expectedValue = null;
    if (expected.trim()) {
      try { expectedValue = JSON.parse(expected); }
      catch { setRunResult({ ok: false, error: 'Expected output must be valid JSON.' }); return; }
    }
    if (!/^[A-Za-z_]\w*$/.test(functionName.trim())) {
      setRunResult({ ok: false, error: 'Entry point must be a valid Python function name.' });
      return;
    }

    workerRef.current?.terminate();
    window.clearTimeout(timeoutRef.current);
    const runId = ++runIdRef.current;
    const worker = new Worker(new URL('./pythonRunner.js', import.meta.url), { type: 'module' });
    workerRef.current = worker;
    setRunResult(null);
    setRunning(true);

    worker.onmessage = ({ data }) => {
      if (data?.runId !== runId) return;
      if (data.phase === 'ready') {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = window.setTimeout(() => {
          worker.terminate();
          if (workerRef.current === worker) workerRef.current = null;
          runIdRef.current++;
          setRunning(false);
          setRunResult({ ok: false, error: 'Stopped after 5 seconds. Check for an infinite loop or very slow input.' });
        }, 5000);
        return;
      }
      if (data.phase === 'result') {
        window.clearTimeout(timeoutRef.current);
        worker.terminate();
        if (workerRef.current === worker) workerRef.current = null;
        setRunning(false);
        setRunResult(data);
      }
    };
    worker.onerror = (error) => {
      window.clearTimeout(timeoutRef.current);
      worker.terminate();
      if (workerRef.current === worker) workerRef.current = null;
      setRunning(false);
      setRunResult({ ok: false, error: error.message || 'Python runtime could not start.' });
    };
    worker.postMessage({ runId, code, args, expected: expectedValue, functionName: functionName.trim() });
    timeoutRef.current = window.setTimeout(() => {
      if (runIdRef.current !== runId) return;
      worker.terminate();
      if (workerRef.current === worker) workerRef.current = null;
      runIdRef.current++;
      setRunning(false);
      setRunResult({ ok: false, error: 'Python is taking too long to start. Check your connection and try again.' });
    }, 60000);
  }

  function stringify(value) {
    if (value === undefined) return 'undefined';
    try { return JSON.stringify(value, (_, item) => typeof item === 'bigint' ? `${item}n` : item, 2); }
    catch { return String(value); }
  }

  function valuesMatch(actual, wanted) {
    const normalize = (value) => Array.isArray(value) ? value.map(normalize)
      : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, normalize(value[key])])) : value;
    try { return JSON.stringify(normalize(actual)) === JSON.stringify(normalize(wanted)); }
    catch { return false; }
  }

  const expectedProvided = runResult?.expected !== null && runResult?.expected !== undefined;
  const matchesExpected = runResult?.ok && (!expectedProvided || valuesMatch(runResult.result, runResult.expected));

  return <div className="shell">
    <aside className="rail">
      <div className="brand"><span className="brand-mark">d</span><span>deepcode</span></div>
      <div className="rail-label">YOUR TRACK</div>
      <button className="nav active"><span>◫</span> LeetCode 150</button>
      <button className="nav muted"><span>⌁</span> Company sets <small>Later</small></button>
      <div className="rail-bottom"><div className="avatar">P</div><div><b>My practice</b><small>Progress stays local for now</small></div></div>
    </aside>

    <main>
      <header className="topbar"><div><span className="crumb">Practice</span><span className="slash">/</span><span>{active.title}</span></div><div className="top-right"><span className="streak">✳ &nbsp; Keep your streak</span><button className="avatar small">P</button></div></header>
      <div className="workspace">
        <section className="problem-pane">
          <div className="eyebrow">THE ESSENTIALS <span>·</span> 150 PROBLEMS</div>
          <h1>Build the pattern.<br /><em>Own the interview.</em></h1>
          <p className="intro">A focused path through the problems that teach the most reusable ideas.</p>
          <div className="progress"><div className="progress-head"><span>YOUR PROGRESS</span><b>0 <small>/ 150 solved</small></b></div><div className="bar"><i /></div></div>
          <div className="list-head"><div><span className="eyebrow">QUESTION LIBRARY</span><b>{visible.length} problems</b></div><div className="filters"><input aria-label="Search questions" placeholder="⌕  Find a problem" value={query} onChange={(e) => setQuery(e.target.value)} /><select value={topic} onChange={(e) => setTopic(e.target.value)}>{topics.map((t) => <option key={t}>{t}</option>)}</select><select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>{['All levels', 'Easy', 'Medium', 'Hard', 'Unspecified'].map((d) => <option key={d}>{d}</option>)}</select></div></div>
          <div className="problem-list">{visible.map((p) => <button key={p.id} onClick={() => choose(p)} className={`problem-row ${active.id === p.id ? 'selected' : ''}`}><span className="check">○</span><span className="problem-title">{String(p.id).padStart(2, '0')}. {p.title}</span><span className={`difficulty ${p.difficulty.toLowerCase()}`}>{p.difficulty}</span></button>)}{visible.length === 0 && <div className="empty">No problems match those filters.</div>}</div>
        </section>

        <section className="editor-pane">
          <div className="editor-top"><div><span className="eyebrow">WORKSPACE</span><h2>{active.title}</h2><span className={`difficulty ${active.difficulty.toLowerCase()}`}>{active.difficulty}</span><span className="topic-pill">{active.topic}</span></div><button className="icon-button" title="More options">···</button></div>
          <div className="editor-toolbar"><div className="language">PY <span>Python 3</span></div><span className="autosave">● &nbsp; Draft saved locally</span></div>
          <div className="code-wrap"><div className="line-nos">{code.split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}</div><textarea spellCheck="false" aria-label="Code editor" value={code} onChange={(e) => setCode(e.target.value)} /></div>
          <div className="test-inputs"><label>ENTRY POINT <span>method name in Solution, if used</span><input aria-label="Python entry point" value={functionName} onChange={(e) => setFunctionName(e.target.value)} /></label><label>FUNCTION ARGUMENTS <span>JSON array</span><textarea aria-label="Function arguments" spellCheck="false" value={testArgs} onChange={(e) => setTestArgs(e.target.value)} placeholder="[]" /></label><label>EXPECTED RETURN <span>optional JSON</span><textarea aria-label="Expected return" spellCheck="false" value={expected} onChange={(e) => setExpected(e.target.value)} placeholder="Optional" /></label></div>
          <div className="editor-actions"><button className="run" onClick={runSolution} disabled={running}>{running ? '◌  Starting Python…' : '▶  Run'}</button><button className="submit" disabled title="Problem-specific test cases are not included yet">Submit solution</button><span className="runner-note">Python · 5 second limit</span></div>
          {runResult && <div className={`run-output ${matchesExpected ? 'success' : 'failure'}`} role="status"><div className="run-output-head"><b>{runResult.ok ? (expectedProvided ? matchesExpected ? 'Output matches expected' : 'Output differs from expected' : 'Compiled and ran') : 'Run failed'}</b><button onClick={() => setRunResult(null)} aria-label="Clear run result">×</button></div>{runResult.error ? <pre>{runResult.error}</pre> : <div className="run-values">{runResult.stdout && <div><span>PRINT OUTPUT</span><pre>{runResult.stdout}</pre></div>}<div><span>RETURN VALUE</span><pre>{stringify(runResult.result)}</pre></div>{expectedProvided && <div><span>EXPECTED</span><pre>{stringify(runResult.expected)}</pre></div>}</div>}</div>}
          <div className="feedback"><div className="feedback-icon">↗</div><div><span className="eyebrow">HOW WE’LL MEASURE OPTIMAL</span><h3>Correctness first. Then complexity.</h3><p>Run Python with JSON arguments and an optional expected return value. Problem-specific examples and edge-case suites are the next layer.</p><div className="feedback-chips"><span>✓ Your test input</span><span>◷ Runtime limit</span><span>↗ Complexity review</span></div></div></div>
          <div className="privacy-note">Python runs in a separate browser worker with a 5 second execution limit. Pyodide loads from jsDelivr the first time you run code.</div>
        </section>
      </div>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
