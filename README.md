# SkillSignal v5.0.0

**[Open SkillSignal on GitHub Pages](https://aym404.github.io/SkillSignal/)** · [Latest release](https://github.com/AYM404/SkillSignal/releases/latest) · [Download offline ZIP](https://github.com/AYM404/SkillSignal/releases/latest/download/SkillSignal-Offline.zip)

**Explore skill demand, plan a career path and compare training capacity in a private, offline-ready web app.**

[![Test and publish](https://github.com/AYM404/SkillSignal/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/AYM404/SkillSignal/actions/workflows/check.yml) [![Offline ready](docs/offline.svg)](https://github.com/AYM404/SkillSignal/releases/latest) [![MIT](docs/mit.svg)](LICENSE)

[Watch the two-minute walkthrough](docs/SkillSignal-demo.mp4) · [User guide](docs/guide.md) · [Data sources and limitations](docs/methodology.md)

![SkillSignal showing PMKVY training and Jobspiq postings in India](docs/overview.png)

Built for **Smart India Hackathon 2026 · SIH26246** — AI-Enabled Labour Market Intelligence and Skill Demand-Supply Forecasting Engine.

## Try it in a minute

| If you are a… | Start here | Try this |
| --- | --- | --- |
| Student or job seeker | [My Skills](https://aym404.github.io/SkillSignal/#personal) | Enter Python and SQL, choose Data Engineer and start a Career GPS route. |
| College or training provider | [Institutions](https://aym404.github.io/SkillSignal/#institutions) | Fill and import the [blank cohort template](examples/) to find curriculum gaps. |
| Workforce planner | [Regions](https://aym404.github.io/SkillSignal/#regions) | Explore PMKVY training in India. Lakshadweep has no published row. |

On Overview, open **Ask the market** and enter “Python demand” or “Fastest growing skills”. Questions requiring missing local data return **Not available**.

### What the numbers mean

Training data comes from [PMKVY](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2297203). National technology posting counts come from [Jobspiq](https://github.com/jobspiq/jobspiq-public) under CC BY 4.0. These populations cannot be subtracted to estimate a skill gap. [See coverage and discrepancies](docs/methodology.md#published-india-dashboard).

The public forecast uses US BLS openings. Indian administrative staffing snapshots are separate. Import aligned monthly records for local gap analysis, forecasting and seat scenarios. Generated test fixtures stay under test/ and never ship in the app.

<details>
<summary>See the other views</summary>

| Career GPS | Regional comparison |
| --- | --- |
| ![Private skills workflow](docs/personal.png) | ![India regional map](docs/regions.png) |
| **Job openings forecast** | **Curriculum alignment** |
| ![BLS openings forecast](docs/openings.png) | ![Institution dashboard](docs/institution.png) |

</details>

## Use your own data

Choose **Import data** for an aggregate CSV, Excel workbook, Word table or text PDF. Review the preview before applying it. [Download blank templates](examples/) or read the [table requirements](docs/guide.md#importing-a-table).

Use **My Skills** for redacted résumés. Documents are processed locally. No login or API key is required. The hosted BLS refresh sends a fixed public series request without your files or filters. Read the [privacy notes](SECURITY.md).

## Run offline

For the exact version in this checkout, run `npm run build` after setup. The root `SkillSignal.html` contains everything needed offline.

For a published build, extract the [release ZIP](https://github.com/AYM404/SkillSignal/releases/latest/download/SkillSignal-Offline.zip). Double-click `SkillSignal.html` on Windows, run `open SkillSignal.html` on macOS or `xdg-open SkillSignal.html` on Linux. The offline file includes a dated job openings snapshot.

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
| `npm run refresh` | Refresh supported public references. IAS tables are manually sourced |

## Repository guide

| Folder | Contents |
| --- | --- |
| [src/](src/) | React views, components and styles |
| [src/data/](src/data/) | Import readers, validation, matching and forecasts |
| [public/data/](public/data/) | Versioned skill catalogue, map and public snapshots |
| [examples/](examples/) | Header-only import templates |
| [scripts/](scripts/) | Build, refresh and demo tools |
| [test/](test/) | Unit tests and browser scenarios |
| [docs/](docs/) | Guides, methodology, screenshots and demo |
| [.github/](.github/) | CI, Pages, releases and contribution templates |

## Development timeline

The project existed before the first commit. Git history starts on **13 December 2026** with **SkillSignal 3.0 already built**. Earlier dates are unknown. The project author reported using Codex for development.

| Repository milestone | What the commits record |
| --- | --- |
| [First snapshot](https://github.com/AYM404/SkillSignal/commit/d1a743a) | Preserved the existing 3.0 app. |
| [Packaging](https://github.com/AYM404/SkillSignal/commit/85d47f9) through [guided setup](https://github.com/AYM404/SkillSignal/commit/8ad99c4) | Added portable releases and first-visit guidance. |
| [Reference data](https://github.com/AYM404/SkillSignal/commit/068bd61) through [planning tools](https://github.com/AYM404/SkillSignal/commit/763eb4e) | Added mapped imports, local sentence vectors, rolling model selection, 120 skills and audience-specific plans. |
| [Regional coverage](https://github.com/AYM404/SkillSignal/commit/3a32b6a) and [region checks](https://github.com/AYM404/SkillSignal/commit/73c6fa2) | Extended the India comparison and corrected market queries. |
| [Release 4.2](https://github.com/AYM404/SkillSignal/commit/1f15f33) | Added private table imports, US job openings forecasts and landscape navigation. |
| [Public data dashboard](https://github.com/AYM404/SkillSignal/commit/62ecf7f) | Replaced generated records with published PMKVY training and Jobspiq tech postings. Missing observations are explicitly labelled. |

## Contribute and publish

Read [Contributing](CONTRIBUTING.md) and the [PowerShell guide](docs/powershell.md). A push to main runs the [test matrix](https://github.com/AYM404/SkillSignal/actions/workflows/check.yml) before calling the Pages workflow. The refreshed build must also pass browser checks before deployment. Version tags starting with `v` trigger the offline release workflow.

[Architecture](ARCHITECTURE.md) · [Sources and methods](docs/methodology.md) · [SIH pitch](docs/pitch.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md) · [Release report](REPORT.md)

Original code is licensed under [MIT](LICENSE). Third-party data and software have their own [notices](NOTICE).
