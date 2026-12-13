# SkillSignal

[![Offline ready](docs/offline.svg)](#open-the-app) ![MIT](docs/mit.svg)

**Version 3 · SIH 2026 · SIH26246** — AI-Enabled Labour Market Intelligence and Skill Demand-Supply Forecasting Engine

## Open the app

From the complete or offline ZIP, extract the files and double-click **SkillSignal.html**. Choose Edge or Chrome if Windows asks which app to use. A source-only clone needs the build below first. The standalone app works offline in a modern desktop browser. No terminal, account, server, tracking or setup keys. Share that original HTML file with friends. Each person starts with a fresh tab.

[Two-minute captioned demo](docs/SkillSignal-demo.mp4) · [User guide](docs/guide.md) · [Methodology, evaluation and dictionary](docs/methodology.md) · [Architecture](docs/architecture.md)

![SkillSignal dashboard with synthetic data](docs/overview.png)

## Private comparisons

In **My Skills → Career GPS**, choose a destination. Select skills, paste text or open a redacted PDF, DOCX, TXT, JPG or PNG. The bundled English OCR engine reads images and PDF pages without text. Review matches, compare a job description and follow an ordered route through prerequisite skills, free resources and practical tasks. The job comparison distinguishes recognised skills, out-of-market matches and text it could not assess. It cannot certify full coverage.

![My Skills input screen](docs/personal.png)

Matching runs locally. The app discards the personal comparison on Clear all, leaving My Skills or reloading. Save progress only if you choose to download a passphrase-protected .signal file. It contains skill selections, the target occupation and completed steps. There are no accounts or cloud history. The app does not add personal inputs to market counts, links, reports, logs or CSV exports. Before sharing a computer, clear the screen and protect your original files. See [privacy limits](docs/guide.md#privacy-limits).

## For colleges and planners

Use **Institutions** with the illustrative group or an anonymised skill-count CSV. Compare shares across skills reported in both sources. **Recommendations** compares seats with demand and supply. Adjust extra supply to test a scenario and follow shared-role transitions. Export a one-page PDF or share a demo market view from the hosted app.

![Aggregate curriculum comparison](docs/institution.png)

## Interpret the data

- Nine demo countries have synthetic monthly skill demand, supply and training capacity. Any country can be represented through a compatible local aggregate CSV. All forecasts are illustrative.
- **Global data** shows a separate World Bank / ILO snapshot across 182 economies. India also has two historical reference figures. The numbers do not establish skill demand.
- Private matching uses a dictionary and binary TF-IDF cosine ranking over 459 O*NET occupational profiles. Review the results manually.
- Forecast compares additive Holt-Winters or a linear fallback with the previous month. On 12 one-step tests of synthetic India demand, the seasonal model scored 1.93% MAPE versus 9.38% for the baseline. Real-world accuracy is unknown.
- Production use needs verified, regularly refreshed labour-market and training data. The included Hindi interface covers core controls. Technical content remains partly in English.

[Forecast evaluation screenshot](docs/forecast.png) · [CSV data dictionary](docs/methodology.md#local-csv) · [Career GPS limitations](docs/methodology.md#career-gps-and-limitations)

![India regional comparison](docs/regions.png)

## Develop from a fresh clone

Use Node.js 20.19+ on the 20.x line or 22.13+ and npm. In the project folder run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. On Windows, use npm.cmd if PowerShell blocks the npm script.

```sh
npm test
npm run build
npm run preview
```

The build type-checks TypeScript and writes the hosted app to dist and the portable version to SkillSignal.html. The single-file bundle includes fonts, a PDF worker, an English OCR engine, app code and reference data. The hosted version loads document readers on demand and caches them in the background for offline use.

Optional checks after building

- `npm run test:browser` uses installed Edge or a browser channel selected via BROWSER_CHANNEL, such as chrome. It tests responsive layouts, controls, exports, offline reload, document import and separate tabs with synthetic inputs.
- `npm run video` creates the two-minute silent walkthrough using local browser captures and FFmpeg.
- `npm run refresh` rebuilds public/data/reference.json from World Bank and O*NET. Internet required only for fetching dependencies, public refreshes and visiting external links. Rebuild to incorporate the snapshot.

## GitHub Pages and downloads

Push the source to your chosen repository and set **Settings → Pages → Source → GitHub Actions**. The [Pages workflow](.github/workflows/pages.yml) publishes on pushes to main or master, manual runs and a monthly schedule. Open the deployment URL from the successful workflow. Add that URL to the repository website field when available. This source bundle has no public hosting URL assigned.

The monthly run refreshes published data before deploying. It does not commit changes. Ordinary pushes can use the bundled snapshot if a refresh fails. On HTTPS, visit once online to cache assets and choose Install app or Add to Home Screen where supported. Use SkillSignal.html for offline use without installation.

The [release workflow](.github/workflows/release.yml) creates a GitHub Release with SkillSignal.html for a pushed version tag beginning with v. Pull requests run [CI](.github/workflows/check.yml) on Node 20 and 22. Keep private documents, local uploads, generated builds and secrets out of commits.

## Licensing

The original application code uses the [MIT license](LICENSE). Third-party code, fonts, maps and reference data retain separate terms. See dist/NOTICE.txt and [provenance](docs/methodology.md#provenance).
