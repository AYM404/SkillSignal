# Architecture

```mermaid
flowchart TD
  W[World Bank, ILO, BLS and PIB] --> R[Monthly Node refresh]
  O[O*NET 30.3] --> R
  R --> J[public/data reference and evidence snapshots]
  J --> B[Vite build]
  B --> H[Standalone HTML]
  B --> P[Pages app with static asset cache]
  H --> U[React session in a browser tab]
  P --> U
  D[Generated demo or validated market table] --> F[Market filters and aggregation]
  F --> U
  F --> M[Seasonal, damped or linear forecast and backtest]
  M --> U
  F --> E[Market CSV or PDF download]
  T[Redacted skills or job text] --> X[Private document parsing and matching]
  J --> X
  F --> X
  X --> V[My Skills view in tab memory]
  V --> C[Clear on exit]
  V --> G[Career GPS and prerequisite traversal]
  G --> S[Optional encrypted progress file]
  S --> G
  F --> I[Programme skill share comparison]
  A[Aggregate cohort table] --> I
  Q[Local English OCR worker] --> X
```

The deployment contains static files. The offline service worker caches a build-specific allowlist and ignores query strings when locating app assets. Personal files are read from file inputs in browser memory. The standalone release additionally blocks network connections using a content security policy. External course navigation is explicit.

The app has two separate sources of truth. Aggregated counts and market filters live in App.tsx. The My Skills component owns its personal state. It receives a read-only view of market summaries and has no function to mutate the market. Navigation unmounts the component. Document extraction uses a local PDF.js worker, filtered DOCX XML or plain text. An inline Tesseract WebAssembly worker recognises English image scans, then terminates. A separate worker validates large market CSVs. Progress files use browser Web Crypto with PBKDF2-SHA256, 600,000 iterations, a random 16-byte salt, AES-256-GCM and a random 12-byte IV. Job and résumé matching are independent.

The reference refresh removes aggregate economies and missing rates. It checks sample size, bounds and occupational coverage before replacing the snapshot. O*NET is pinned to a version for reproducibility. The annual indicator falls back one year when coverage is insufficient. It never turns an unemployment percentage into a skill count.
On request, a hosted browser can fetch a fixed public job openings series. It checks continuity and vintage before updating the job chart. No document content is sent. Excel and legacy DOC parsing run in a short-lived worker. DOCX uses XML and PDF uses positioned text. Table data goes through the same validation as CSV.
