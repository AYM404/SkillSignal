# Branch verification

## Public data dashboard · 14 December 2026

Windows and Edge, local release candidate. All five commands exited successfully in order.

| Check | Result |
| --- | --- |
| npm ci | 97 packages installed, 98 audited. esbuild install-script warning. |
| npm test | 31 passed, 0 failed, 0 skipped |
| npm run build | portable/index.html 14,471.24 kB, gzip 7,796.93 kB. Large-chunk warning. |
| npm run test:browser | Browser checks passed |
| npm audit | found 0 vulnerabilities |

Checked 140 state-year and 144 sector-year observations against the ministry annexures. Checked annual sums, missing Lakshadweep and the FY 2024–25 discrepancy. Public query tests distinguish national posting counts from unsupported local requests. Browser tests cover public and privately imported views, the learning path, language and mobile checks, links, document parsing, offline operation, exports and tab isolation. Fixtures are confined to the test suite. No remote deployment was tested.

## Original baseline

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

## Earlier navigation and refactor checks

On the same Windows setup after the application changes, all five commands again exited 0 in order.

| Command | Output |
| --- | --- |
| npm ci | added 97 packages, and audited 98 packages in 19s |
| npm test | tests 29, pass 29, fail 0, cancelled 0, skipped 0, todo 0 |
| npm run build | portable/index.html 14,411.19 kB, gzip 7,787.40 kB |
| npm run test:browser | Browser checks passed |
| npm audit | found 0 vulnerabilities |

npm still warned about the esbuild postinstall script and Vite warned about chunks over 500 kB. Neither warning was suppressed.

In Edge at 375 px, the browser test chose Enter my skills, supplied sample SQL and Python text, checked the missing skill rows and followed View my learning plan to a focused next action. It verified the downloaded PDF signature and checked the private test marker was absent from the PDF and URL. The suite also checked Maharashtra and Karnataka in Forecast, source labels, the offline build, imports and per-tab isolation. These local checks do not run GitHub Actions or deploy Pages.
