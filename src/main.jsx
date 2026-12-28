import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import problems from './problems.json';
import problemContent from './problemContent.js';
import './style.css';

function App() {
  const [active, setActive] = useState(problems[0]);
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
    const content = problemContent[problem.id];
    setCode(content?.solutions?.at(-1)?.code || `# ${problem.title}\nclass Solution:\n    def solve(self, *args):\n        # Implement your approach here.\n        raise NotImplementedError\n`);
    setFunctionName(content?.solutions ? (problem.id === 1 ? 'merge' : 'solution') : 'solve');
    setTestArgs('[]');
    setExpected('');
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
        tests = [{ name: 'Your custom test', args, expected: expectedValue, target: 'result', hasExpected: expected.trim().length > 0 }];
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

  function editorKeyDown(event) {
    const textarea = event.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    if (event.key === 'Tab') {
      event.preventDefault();
      if (event.shiftKey) {
        const lineStart = code.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
        const line = code.slice(lineStart);
        const spaces = line.match(/^ {1,4}/)?.[0]?.length || 0;
        if (spaces) {
          const next = code.slice(0, lineStart) + code.slice(lineStart + spaces);
          setCode(next);
          requestAnimationFrame(() => { textarea.selectionStart = textarea.selectionEnd = Math.max(lineStart, start - spaces); });
        }
        return;
      }
      const next = code.slice(0, start) + '    ' + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => { textarea.selectionStart = textarea.selectionEnd = start + 4; });
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const lineStart = code.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      const currentLine = code.slice(lineStart, start);
      let indent = currentLine.match(/^\s*/)?.[0] || '';
      if (currentLine.trimEnd().endsWith(':')) indent += '    ';
      else if (/^\s*(return|pass|break|continue|raise)\b/.test(currentLine) && indent.length >= 4) indent = indent.slice(0, -4);
      const inserted = `\n${indent}`;
      setCode(code.slice(0, start) + inserted + code.slice(end));
      requestAnimationFrame(() => { textarea.selectionStart = textarea.selectionEnd = start + inserted.length; });
    }
  }

  const testOutcomes = runResult?.results?.map((test) => ({ ...test, passed: test.ok && (!test.hasExpected || valuesMatch(test.actual, test.expected)) }));
  const passedCount = testOutcomes?.filter((test) => test.passed).length || 0;
  const totalCount = testOutcomes?.length || 0;
  const allTestsHaveExpected = testOutcomes?.every((test) => test.hasExpected) || false;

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
          <div className="prompt-card"><span className="eyebrow">PROBLEM</span><p>{activeContent?.prompt || `This question is in the library, but its original prompt and examples have not been authored in DeepCode yet.`}</p>{activeContent?.constraints && <div className="constraints"><b>Constraints</b>{activeContent.constraints.map((constraint) => <code key={constraint}>{constraint}</code>)}</div>}</div>
          {activeContent?.examples && <div className="examples-card"><div className="examples-head"><span className="eyebrow">SAMPLE TEST CASES</span><span>{activeContent.examples.length} examples</span></div>{activeContent.examples.map((example) => <div className="example-row" key={example.name}><b>{example.name}</b><code>args = {stringify(example.args)}</code><code>expected {example.target === 'arg:0' ? 'nums1 after call' : 'return'} = {stringify(example.expected)}</code></div>)}</div>}
          <div className="editor-toolbar"><div className="language">PY <span>Python 3 · Tab = 4 spaces</span></div><span className="autosave">● &nbsp; Local draft</span></div>
          <div className="code-wrap"><div className="line-nos">{code.split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}</div><textarea spellCheck="false" aria-label="Code editor" value={code} onKeyDown={editorKeyDown} onChange={(e) => setCode(e.target.value)} /></div>
          <div className="test-inputs"><label>ENTRY POINT <span>method name in Solution, if used</span><input aria-label="Python entry point" value={functionName} onChange={(e) => setFunctionName(e.target.value)} /></label><label>FUNCTION ARGUMENTS <span>JSON array</span><textarea aria-label="Function arguments" spellCheck="false" value={testArgs} onChange={(e) => setTestArgs(e.target.value)} placeholder="[]" /></label><label>EXPECTED RETURN <span>optional JSON</span><textarea aria-label="Expected return" spellCheck="false" value={expected} onChange={(e) => setExpected(e.target.value)} placeholder="Optional" /></label></div>
          <div className="editor-actions"><button className="run" onClick={() => runSolution('examples')} disabled={running}>{running ? '◌  Running tests…' : '▶  Run sample tests'}</button><button className="submit" onClick={() => runSolution('custom')} disabled={running}>Run custom test</button><span className="runner-note">Python · 5 second limit</span></div>
          {runResult && <div className={`run-output ${runResult.error || (allTestsHaveExpected && totalCount > 0 && passedCount !== totalCount) ? 'failure' : 'success'}`} role="status"><div className="run-output-head"><b>{runResult.error ? 'Run failed' : allTestsHaveExpected ? `${passedCount} of ${totalCount} tests passed` : `${totalCount} test ran`}</b><button onClick={() => setRunResult(null)} aria-label="Clear run result">×</button></div>{runResult.error ? <pre>{runResult.error}</pre> : <div className="test-results">{testOutcomes.map((test) => <div className={`test-result ${test.passed ? 'passed' : 'failed'}`} key={test.name}><b>{test.passed ? '✓' : '×'} {test.name}</b><span>{test.hasExpected ? test.passed ? 'Passed' : 'Failed' : 'Ran'}</span><code>Output: {stringify(test.actual)}</code>{test.hasExpected && <code>Expected: {stringify(test.expected)}</code>}</div>)}</div>}</div>}
          {activeContent?.solutions ? <section className="solutions-card"><span className="eyebrow">SOLUTION APPROACHES</span><h3>From straightforward to optimal</h3>{activeContent.solutions.map((solution) => <details className="solution-option" key={solution.name}><summary><span>{solution.name}</span><small>{solution.complexity}</small></summary><p>{solution.explanation}</p><pre>{solution.code}</pre></details>)}</section> : <section className="solutions-card solutions-empty"><span className="eyebrow">SOLUTION APPROACHES</span><p>Original explanations and solution variants for this problem haven’t been authored yet.</p></section>}
          <div className="privacy-note">Python runs in a separate browser worker with a 5 second execution limit. Pyodide loads from jsDelivr the first time you run code.</div>
        </section>
      </div>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
