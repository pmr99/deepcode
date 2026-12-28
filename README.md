# DeepCode

DeepCode is a Python-first coding practice workspace built around the 150 problem titles supplied for this project.

## Run locally

From this folder:

```bash
npm install
npm run dev
```

Open the local URL Vite prints. The editor runs Python in a browser worker with Pyodide. On the first run, the browser downloads the Python runtime from jsDelivr, so an internet connection is needed. The editor accepts a Python function or a `Solution` class method. Tab inserts four spaces, and Enter continues indentation (adding a level after a colon). Runs stop after five seconds.

## Current scope

- The question library is searchable and filterable by topic and difficulty.
- Merge Sorted Array currently has an original prompt, constraints, three sample cases, and three solution approaches from straightforward to optimal.
- Sample cases report a pass count and display actual and expected values, including checks of in-place array mutation.
- Custom input lets you run a JSON argument list and inspect the output; add an expected JSON value to compare it.
- The remaining library entries are titles only for now. DeepCode labels their prompts, sample tests, and solution notes as not authored yet.

## Next steps

Continue authoring each problem's original prompt, examples, and multiple solution approaches in `src/problemContent.js`. For useful optimality feedback, store expected time and space bounds and explain when a correct solution is slower than the known target. A future server-side judge should run submissions in isolated sandboxes with CPU, memory, and network limits.
