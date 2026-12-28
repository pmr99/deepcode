import React, { useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { keymap } from '@codemirror/view';
import { indentUnit } from '@codemirror/language';
import { createRoot } from 'react-dom/client';
import problems from './problems.json';
import problemContent from './problemContent.js';
import './style.css';

function App() {
  const [active, setActive] = useState(problems[0]);
  const [homeView, setHomeView] = useState(false);
  const [completed, setCompleted] = useState(() => {
    try { return JSON.parse(localStorage.getItem('deepcode:solved') || '[]'); }
    catch { return []; }
  });
  const activeContent = problemContent[active.id];
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('All topics');
  const [difficulty, setDifficulty] = useState('All levels');
  const [code, setCode] = useState('class Solution:\n    def merge(self, nums1, m, nums2, n):\n        # Merge into nums1 in place.\n        pass\n');
  const [functionName, setFunctionName] = useState('merge');
  const [testArgs, setTestArgs] = useState('[[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3]');
  const [expected, setExpected] = useState('[1, 2, 2, 3, 5, 6]');
  const [runResult, setRunResult] = useState(null);
  const [running, setRunning] = useState(false);
  const workerRef = useRef(null);
  const runIdRef = useRef(0);
  const timeoutRef = useRef(null);
  const editorExtensions = useMemo(() => [
    python(),
    indentUnit.of('    '),
    keymap.of([{
      key: 'Backspace',
      run(view) {
        const selection = view.state.selection.main;
        if (!selection.empty) return false;
        const line = view.state.doc.lineAt(selection.head);
        const beforeCursor = line.text.slice(0, selection.head - line.from);
        if (!/^ +$/.test(beforeCursor)) return false;
        const previousStop = Math.floor((beforeCursor.length - 1) / 4) * 4;
        view.dispatch({ changes: { from: selection.head - (beforeCursor.length - previousStop), to: selection.head }, selection: { anchor: selection.head - (beforeCursor.length - previousStop) } });
        return true;
      },
    }]),
  ], []);

  useEffect(() => () => {
    workerRef.current?.terminate();
    window.clearTimeout(timeoutRef.current);
  }, []);

  useEffect(() => { localStorage.setItem('deepcode:solved', JSON.stringify(completed)); }, [completed]);

  const topics = useMemo(() => ['All topics', ...new Set(problems.map((p) => p.topic))], []);
  const visible = useMemo(() => problems.filter((p) =>
    p.title.toLowerCase().includes(query.toLowerCase()) &&
    (topic === 'All topics' || p.topic === topic) &&
    (difficulty === 'All levels' || p.difficulty === difficulty)
  ), [query, topic, difficulty]);

  function choose(problem) {
    setActive(problem);
    setHomeView(false);
    const content = problemContent[problem.id];
    setCode(content?.starter || `# ${problem.title}\nclass Solution:\n    def solve(self, *args):\n        # Implement your approach here.\n        raise NotImplementedError\n`);
    setFunctionName(content?.functionName || 'solve');
    const example = content?.examples?.[0];
    setTestArgs(example ? JSON.stringify(example.args) : '[]');
    setExpected(example?.expected === undefined ? '' : JSON.stringify(example.expected));
    setRunResult(null);
  }

  function runSolution(testMode) {
    let tests;
    if (testMode === 'examples') {
      tests = activeContent?.examples || [];
      if (!tests.length) {
        setRunResult({ ok: false, error: 'Sample tests are not authored for this problem yet. Use Run custom test with your own input.' });
        return;
      }
    } else {
      try {
        const args = JSON.parse(testArgs);
        if (!Array.isArray(args)) throw new Error('Arguments must be a JSON array.');
        const expectedValue = expected.trim() ? JSON.parse(expected) : null;
        tests = [{ name: 'Your custom test', args, expected: expectedValue, target: activeContent?.examples?.[0]?.target || 'result', hasExpected: expected.trim().length > 0 }];
      } catch (error) {
        setRunResult({ ok: false, error: error.message || 'Check that your input and expected output are valid JSON.' });
        return;
      }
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
        const passedAll = data.ok && data.results?.length > 0 && data.results.every((test) => test.ok && (!test.hasExpected || valuesMatch(test.actual, test.expected)));
        if (testMode === 'examples' && passedAll) setCompleted((current) => current.includes(active.id) ? current : [...current, active.id]);
      }
    };
    worker.onerror = (error) => {
      window.clearTimeout(timeoutRef.current);
      worker.terminate();
      if (workerRef.current === worker) workerRef.current = null;
      setRunning(false);
      setRunResult({ ok: false, error: error.message || 'Python runtime could not start.' });
    };
    worker.postMessage({ runId, code, tests, functionName: functionName.trim() });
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

  const testOutcomes = runResult?.results?.map((test) => ({ ...test, passed: test.ok && (!test.hasExpected || valuesMatch(test.actual, test.expected)) }));
  const passedCount = testOutcomes?.filter((test) => test.passed).length || 0;
  const totalCount = testOutcomes?.length || 0;
  const allTestsHaveExpected = testOutcomes?.every((test) => test.hasExpected) || false;
  const solvedCount = completed.length;

  return <div className="shell">
    <aside className="rail">
      <button className="brand" onClick={() => setHomeView(true)}><span className="brand-mark">d</span><span>deepcode</span></button>
      <button className={`nav ${homeView ? 'active' : ''}`} onClick={() => setHomeView(true)}><span>⌂</span> Practice home</button>
      <button className="nav collection-nav" onClick={() => setHomeView(true)}><span>◫</span> LeetCode 150 <small>{solvedCount}/{problems.length}</small></button>
      <div className="sidebar-progress"><div><span>COMPLETED</span><b>{solvedCount} / {problems.length}</b></div><div className="bar"><i style={{ width: `${(solvedCount / problems.length) * 100}%` }} /></div></div>
      <div className="sidebar-library-head"><span>QUESTIONS</span><span>{visible.length}</span></div>
      <input className="sidebar-search" aria-label="Search questions" placeholder="Search questions…" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="sidebar-filters"><select aria-label="Filter by topic" value={topic} onChange={(e) => setTopic(e.target.value)}>{topics.map((t) => <option key={t}>{t}</option>)}</select><select aria-label="Filter by difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>{['All levels', 'Easy', 'Medium', 'Hard', 'Unspecified'].map((d) => <option key={d}>{d}</option>)}</select></div>
      <nav className="sidebar-questions" aria-label="LeetCode 150 questions">{visible.map((problem) => <button key={problem.id} onClick={() => choose(problem)} className={`sidebar-question ${active.id === problem.id && !homeView ? 'selected' : ''}`}><span className={`question-check ${completed.includes(problem.id) ? 'done' : ''}`}>{completed.includes(problem.id) ? '✓' : ''}</span><span className="sidebar-question-title"><small>{String(problem.id).padStart(2, '0')}</small>{problem.title}</span><span className={`difficulty ${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span></button>)}</nav>
      <div className="rail-bottom"><div className="avatar">P</div><div><b>My practice</b><small>Saved in this browser</small></div></div>
    </aside>

    <main>
      <header className="topbar"><div><button className="crumb crumb-link" onClick={() => setHomeView(true)}>Practice</button><span className="slash">/</span><span>{homeView ? 'LeetCode 150' : active.title}</span></div><div className="top-right"><span className="streak">✳ &nbsp; Keep your streak</span><button className="avatar small">P</button></div></header>
      {homeView ? <section className="home-view"><div className="eyebrow">YOUR PRACTICE TRACK</div><h1>LeetCode 150</h1><p>Choose a question from the sidebar or browse the full set here.</p><div className="home-stats"><div><b>{problems.length}</b><span>questions</span></div><div><b>{solvedCount}</b><span>completed</span></div><div><b>{problems.length - solvedCount}</b><span>to go</span></div></div><div className="home-question-grid">{visible.map((problem) => <button key={problem.id} onClick={() => choose(problem)} className="home-question"><span className={`question-check ${completed.includes(problem.id) ? 'done' : ''}`}>{completed.includes(problem.id) ? '✓' : ''}</span><span><small>QUESTION {String(problem.id).padStart(2, '0')}</small><b>{problem.title}</b></span><span className={`difficulty ${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span></button>)}</div></section> : <div className="workspace">
        <section className="problem-pane">
          <div className="problem-heading"><div className="eyebrow">QUESTION {String(active.id).padStart(2, '0')} <span>·</span> {problems.length} PROBLEMS</div><h1>{active.title}</h1><span className={`difficulty ${active.difficulty.toLowerCase()}`}>{active.difficulty}</span><span className="topic-pill">{active.topic}</span></div>
          <div className="prompt-card"><span className="eyebrow">PROBLEM</span><p>{activeContent?.prompt || `The prompt, constraints, examples, and solution notes for ${active.title} are being authored. You can still use the editor with your own input.`}</p>{activeContent?.constraints && <div className="constraints"><b>Constraints</b>{activeContent.constraints.map((constraint) => <code key={constraint}>{constraint}</code>)}</div>}</div>
          {activeContent?.examples && <div className="examples-card"><div className="examples-head"><span className="eyebrow">EXAMPLES</span><span>{activeContent.examples.length} cases</span></div>{activeContent.examples.map((example, index) => <div className="example-row" key={example.name}><b><span className="example-number">{index + 1}</span>{example.name}</b><code><i>Input</i> {stringify(example.args)}</code><code><i>Output</i> {stringify(example.expected)}</code></div>)}</div>}
        </section>
        <section className="editor-pane">
          <div className="editor-top"><div><span className="eyebrow">WORKSPACE</span><h2>{active.title}</h2><span className={`difficulty ${active.difficulty.toLowerCase()}`}>{active.difficulty}</span><span className="topic-pill">{active.topic}</span></div><button className="icon-button" title="More options">···</button></div>
          <div className="editor-toolbar"><div className="language">PY <span>Python 3 · Tab = 4 spaces</span></div><span className="autosave">● &nbsp; Local draft</span></div>
          <div className="code-editor"><CodeMirror aria-label="Code editor" value={code} onChange={setCode} extensions={editorExtensions} indentWithTab basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true, highlightActiveLineGutter: true, bracketMatching: true, closeBrackets: true, tabSize: 4 }} theme="dark" height="min(44vh, 480px)" /></div>
          <div className="test-inputs"><label>ENTRY POINT <span>method name in Solution, if used</span><input aria-label="Python entry point" value={functionName} onChange={(e) => setFunctionName(e.target.value)} /></label><label>FUNCTION ARGUMENTS <span>JSON array</span><textarea aria-label="Function arguments" spellCheck="false" value={testArgs} onChange={(e) => setTestArgs(e.target.value)} placeholder="[]" /></label><label>EXPECTED RETURN <span>optional JSON</span><textarea aria-label="Expected return" spellCheck="false" value={expected} onChange={(e) => setExpected(e.target.value)} placeholder="Optional" /></label></div>
          <div className="editor-actions"><button className="run" onClick={() => runSolution('examples')} disabled={running}>{running ? '◌  Running tests…' : '▶  Run sample tests'}</button><button className="submit" onClick={() => runSolution('custom')} disabled={running}>Run custom test</button><span className="runner-note">Python · 5 second limit</span></div>
          {runResult && <div className={`run-output ${runResult.error || (allTestsHaveExpected && totalCount > 0 && passedCount !== totalCount) ? 'failure' : 'success'}`} role="status"><div className="run-output-head"><b>{runResult.error ? 'Run failed' : allTestsHaveExpected ? `${passedCount} of ${totalCount} tests passed` : `${totalCount} test ran`}</b><button onClick={() => setRunResult(null)} aria-label="Clear run result">×</button></div>{runResult.error ? <pre>{runResult.error}</pre> : <div className="test-results">{testOutcomes.map((test) => <div className={`test-result ${test.passed ? 'passed' : 'failed'}`} key={test.name}><b>{test.passed ? '✓' : '×'} {test.name}</b><span>{test.hasExpected ? test.passed ? 'Passed' : 'Failed' : 'Ran'}</span><code>Output: {stringify(test.actual)}</code>{test.hasExpected && <code>Expected: {stringify(test.expected)}</code>}</div>)}</div>}</div>}
          {activeContent?.solutions ? <section className="solutions-card"><span className="eyebrow">SOLUTION APPROACHES</span><h3>From straightforward to optimal</h3>{activeContent.solutions.map((solution) => <details className="solution-option" key={solution.name}><summary><span>{solution.name}</span><small>{solution.complexity}</small></summary><p>{solution.explanation}</p><pre>{solution.code}</pre></details>)}</section> : <section className="solutions-card solutions-empty"><span className="eyebrow">SOLUTION APPROACHES</span><p>Original explanations and solution variants for this problem haven’t been authored yet.</p></section>}
          <div className="privacy-note">Python runs in a separate browser worker with a 5 second execution limit. Pyodide loads from jsDelivr the first time you run code.</div>
        </section>
      </div>}
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
