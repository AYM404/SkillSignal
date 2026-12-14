# Branch verification

Before edits at 73b4679 on Windows with Node 26.13.1 and npm 11.20.0, all five commands exited 0 in order.

| Command | Baseline |
| --- | --- |
| npm ci | added 97 packages, audited 98, esbuild postinstall allowScripts warning |
| npm test | 27 passed, 0 failed, 0 skipped |
| npm run build | portable/index.html 14,402.82 kB, gzip 7,785.00 kB. Large chunk warning. |
| npm run test:browser | Browser checks passed (Edge) |
| npm audit | found 0 vulnerabilities |

## Refactor comparison

Before the navigation update, Edge captured full-page PNGs of all ten routes on the production preview at 1366 × 850 and 375 × 850. Both builds used the same data, fonts and disabled animations. Compared decoded RGBA buffers. Dimensions matched in all 20 pairs. All ten mobile captures and eight desktop captures matched pixel for pixel. Desktop Skill explorer differed at 16 pixels across 1366 × 8340, and Institutions at 29 pixels across 1366 × 7544. No layout shift was observed. The subsequent navigation changes are intentional.
