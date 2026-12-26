# DeepCode

DeepCode is a Python-first coding practice workspace built around the 150 problem titles supplied for this project.

## Run locally

From this folder:

```bash
npm install
npm run dev
```

Open the local URL Vite prints. The editor runs Python in a browser worker with Pyodide. On the first run, the browser downloads the Python runtime from jsDelivr, so an internet connection is needed. The editor accepts a Python function (or a `Solution` class method), a JSON array of arguments, and an optional expected JSON return value. Runs stop after five seconds.

## Current scope

- The question library is searchable and filterable by topic and difficulty.
- **Run** executes the current Python code against the arguments you provide.
- An optional expected return value is compared with the actual output.
- **Submit** is disabled until problem-specific examples and test cases are authored.
- The library currently contains problem titles and difficulty labels, not full prompts, constraints, examples, or canonical solutions.

## Next steps

Add original problem statements and authored examples/test cases, then enable submission against those tests. For useful optimality feedback, store expected time and space bounds and explain when a correct solution is slower than the known target. A future server-side judge should run submissions in isolated sandboxes with CPU, memory, and network limits.
