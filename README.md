# SkillSignal

**Explore skill demand, plan a career path and compare training capacity in a private, offline-ready web app.**

[![Pages build](https://github.com/AYM404/SkillSignal/actions/workflows/pages.yml/badge.svg)](https://github.com/AYM404/SkillSignal/actions/workflows/pages.yml) [![Offline ready](docs/offline.svg)](https://github.com/AYM404/SkillSignal/releases/latest) [![MIT](docs/mit.svg)](LICENSE)

[**Open the app**](https://aym404.github.io/SkillSignal/) · [Download offline ZIP](https://github.com/AYM404/SkillSignal/releases/latest/download/SkillSignal-Offline.zip) · [Watch the two-minute demo](docs/SkillSignal-demo.mp4) · [User guide](docs/guide.md)

![SkillSignal dashboard showing illustrative skill demand, supply, and gaps in India](docs/overview.png)

Built for **Smart India Hackathon 2026 · SIH26246** — AI-Enabled Labour Market Intelligence and Skill Demand-Supply Forecasting Engine.

## Try it in a minute

| If you are a… | Start here | Try this |
| --- | --- | --- |
| Student or job seeker | [My Skills](https://aym404.github.io/SkillSignal/#personal) | Enter Python and SQL, choose Data Engineer and start a Career GPS route. |
| College or training provider | [Institutions](https://aym404.github.io/SkillSignal/#institutions) | Import the [sample cohort](examples/) to find curriculum gaps. |
| Workforce planner | [Regions](https://aym404.github.io/SkillSignal/?compare=#regions) | Compare 28 Indian states and 8 union territories. Try adding seats in Recommendations. |

On Overview, open **Ask the market** and enter “Which skills are growing fastest in Karnataka for manufacturing?” The app shows the filters and ranked results.

### What the numbers mean

The skill counts, training scenarios and sample files are synthetic. The [U.S. job openings forecast](https://aym404.github.io/SkillSignal/#openings) uses published BLS observations. Choose **Refresh from BLS** to check the latest available month. Forecast ranges are approximate. Planning decisions require verified, regularly updated local records.

<details>
<summary>See the other views</summary>

| Career GPS | Regional comparison |
| --- | --- |
| ![Private skills workflow](docs/personal.png) | ![India regional map](docs/regions.png) |
| **Job openings forecast** | **Curriculum alignment** |
| ![BLS openings forecast](docs/openings.png) | ![Institution dashboard](docs/institution.png) |

</details>

## Use your own data

Choose **Import data** for an aggregate CSV, Excel workbook, Word table or text PDF. Review the preview before applying it. [Download examples](examples/) or read the [table requirements](docs/guide.md#importing-a-table).

Use **My Skills** for redacted résumés. Documents are processed locally. No login or API key is required. The hosted BLS refresh sends a fixed public series request without your files or filters. Read the [privacy notes](SECURITY.md).

## Run offline

Extract the [release ZIP](https://github.com/AYM404/SkillSignal/releases/latest/download/SkillSignal-Offline.zip). Double-click `SkillSignal.html` on Windows, run `open SkillSignal.html` on macOS or `xdg-open SkillSignal.html` on Linux. The offline file includes a dated job openings snapshot.

## Develop locally

Use Node.js 22.13+ or Node.js 20.19+ on the 20.x line. From a new folder in PowerShell run

```powershell
git clone https://github.com/AYM404/SkillSignal.git
Set-Location SkillSignal
npm.cmd ci
npm.cmd run doctor
npm.cmd run dev
```

Open the local URL shown by Vite. On macOS or Linux use `cd` and `npm` in place of `Set-Location` and `npm.cmd`.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the unit tests |
| `npm run build` | Type-check and produce the Pages build and offline HTML |
| `npm run test:browser` | Check the built app in Edge, or set BROWSER_CHANNEL to chrome |
| `npm run refresh:jobs` | Refresh the BLS snapshot |
| `npm run refresh` | Refresh the other public reference datasets |

## Repository guide

| Folder | Contents |
| --- | --- |
| [src/](src/) | React views, components and styles |
| [src/data/](src/data/) | Import readers, validation, matching and forecasts |
| [public/data/](public/data/) | Versioned skill catalogue, map and public snapshots |
| [examples/](examples/) | Synthetic tables ready to import |
| [scripts/](scripts/) | Build, refresh and demo tools |
| [test/](test/) | Unit tests and browser scenarios |
| [docs/](docs/) | Guides, methodology, screenshots and demo |
| [.github/](.github/) | CI, Pages, releases and contribution templates |

## Contribute and publish

Read [Contributing](CONTRIBUTING.md) and the [PowerShell guide](docs/powershell.md). A push to main triggers [GitHub Pages deployment](https://github.com/AYM404/SkillSignal/actions/workflows/pages.yml). Version tags starting with `v` trigger the offline release workflow.

[Architecture](ARCHITECTURE.md) · [Sources and methods](docs/methodology.md) · [SIH pitch](docs/pitch.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md) · [Release report](REPORT.md)

Original code is licensed under [MIT](LICENSE). Third-party data and software have their own [notices](NOTICE).
