import { loadPyodide, version } from 'pyodide';

let pyodidePromise;

self.onmessage = async ({ data }) => {
  const { runId, code, tests, functionName } = data;
  try {
    pyodidePromise ||= loadPyodide({ indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/` });
    const pyodide = await pyodidePromise;
    self.postMessage({ runId, phase: 'ready' });
    const printed = [];
    pyodide.setStdout({ batched: (text) => printed.push(text) });
    pyodide.setStderr({ batched: (text) => printed.push(text) });

    const results = [];
    for (const test of tests) {
      const namespace = pyodide.runPython('dict()');
      const pythonArgs = pyodide.toPy(test.args);
      pyodide.globals.set('__deepcode_code', code);
      pyodide.globals.set('__deepcode_namespace', namespace);
      pyodide.globals.set('__deepcode_args', pythonArgs);
      pyodide.globals.set('__deepcode_function_name', functionName);
      pyodide.runPython(`
__deepcode_namespace["__name__"] = "__deepcode__"
exec(__deepcode_code, __deepcode_namespace)
if "Solution" in __deepcode_namespace:
    __deepcode_instance = __deepcode_namespace["Solution"]()
    __deepcode_entry = getattr(__deepcode_instance, __deepcode_function_name)
else:
    __deepcode_entry = __deepcode_namespace.get(__deepcode_function_name)
if __deepcode_entry is None:
    raise NameError("Could not find function " + __deepcode_function_name)
__deepcode_result = __deepcode_entry(*__deepcode_args)
`);

      const resultProxy = pyodide.globals.get('__deepcode_result');
      const convert = (value) => value?.toJs ? value.toJs({ dict_converter: Object.fromEntries }) : value;
      const returned = convert(resultProxy);
      const finalArgs = convert(pythonArgs);
      let actual = returned;
      if (test.target?.startsWith('arg:')) actual = finalArgs[Number(test.target.slice(4))];
      results.push({ name: test.name, ok: true, actual, expected: test.expected, hasExpected: test.hasExpected ?? test.expected !== undefined, stdout: printed.splice(0).join('\n') });
      resultProxy?.destroy?.();
      pythonArgs.destroy();
      namespace.destroy();
    }
    self.postMessage({ runId, phase: 'result', ok: true, results });
  } catch (error) {
    self.postMessage({ runId, phase: 'result', ok: false, error: error?.message || String(error) });
  }
};
