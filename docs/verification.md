# Branch verification

Before edits at 73b4679 on Windows with Node 26.13.1 and npm 11.20.0, all five commands exited 0 in order.

| Command | Baseline |
| --- | --- |
| npm ci | added 97 packages, audited 98, esbuild postinstall allowScripts warning |
| npm test | 27 passed, 0 failed, 0 skipped |
| npm run build | portable/index.html 14,402.82 kB, gzip 7,785.00 kB. Large chunk warning. |
| npm run test:browser | Browser checks passed (Edge) |
| npm audit | found 0 vulnerabilities |
