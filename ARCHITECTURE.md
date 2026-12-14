# Architecture

```mermaid
flowchart TD
  R[PIB, WDI, O*NET and BLS] --> A[Refresh and validate]
  A --> J[Bundled reference snapshots]
  J --> U[Read-only context and US benchmark]
  T[Taxonomy v4] --> G[Synthetic market generator]
  API[BLS fixed public series] --> O[Standalone US forecast view]
  C[Local aggregate files] --> N[Extract table]
  N --> W[Validation worker]
  W --> M[Selected market]
  G --> M
  M --> F[Filters and time series]
  F --> B[Forecast comparison]
  F --> P[Planner, alerts and aggregate reports]
  F --> L[Career GPS]
  D[Redacted input] --> X[Local parsing and OCR]
  X --> S[Aliases, TF-IDF, optional Potion]
  S --> L
  T --> L
  L --> E[Optional encrypted progress]
  L --> Q[Public curriculum steps PDF]
```

React keeps the market and personal session separate. The personal component receives market data without a write callback. Clearing or unmounting invalidates scans. Institution counts belong to their view. Only public catalogue steps enter a study PDF. No résumé, scan, matched input list or progress history enters that report.

Vite emits a hosted app and a separate single-file build. The hosted service worker uses a build-specific asset allowlist. On the web, readers and embeddings run on demand. The standalone bundle embeds workers and weights. See [implementation notes](docs/architecture.md).

## Browser shell

- `src/routing.ts` owns the route registry, page labels and hash lookup.
- `src/useWorkspace.ts` manages filters, navigation effects, market calculations and sharing. Private inputs stay inside My Skills.
- `src/Layout.tsx` renders the header, drawer and filters. `src/App.tsx` composes the selected view and dialogs.
- `src/style.css` loads the base layout and chart rules, then feature styles, then the landscape theme in `flow.css`. Preserve this order for the offline and hosted builds.
