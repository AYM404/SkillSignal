# SkillSignal

[Try the web app](https://aym404.github.io/SkillSignal/) · [Download the offline HTML](https://aym404.github.io/SkillSignal/SkillSignal.html) · [Source](https://github.com/AYM404/SkillSignal)

[![CI](docs/ci.svg)](.github/workflows/check.yml) ![Offline](docs/offline.svg) ![MIT](docs/mit.svg)

Compare what employers need with what people know, then choose a learning or training priority.

Students need a next step. Colleges need to see curriculum gaps. Planners need to know whether training capacity is enough. SkillSignal lets all three explore the same evidence without an account.

## Try it

Open the [U.S. job openings forecast](https://aym404.github.io/SkillSignal/#openings) and choose **Refresh from BLS** to check the latest published month. This uses one public API request without an account or key. The offline edition uses a dated snapshot. [View a forecast screenshot](docs/openings.png).

Use **Import data** with an Excel workbook, Word table, text PDF or CSV. See the [table guide](docs/guide.md#importing-a-table). Keep résumés in My Skills.

On Overview, expand **Ask the market** and enter “Which skills are growing fastest in Karnataka for manufacturing?” Open [Regions](https://aym404.github.io/SkillSignal/?compare=#regions) for the full Indian demo. Choose all 28 states, the 8 union territories, or a custom comparison.

Open the app in a browser or download SkillSignal.html using the links above. Extract any ZIP first. Double-click the file in a current desktop browser. On Windows choose Open with Edge. On macOS use `open SkillSignal.html`. On Linux use `xdg-open SkillSignal.html`.

- Explore demand and supply by market. ![Overview](docs/overview.png)
- Plan a private route from skills to a role. ![Career GPS](docs/personal.png)
- Examine forecast uncertainty and errors. ![Forecast](docs/forecast.png)
- Compare regions. ![Regions](docs/regions.png)
- Check programme alignment with aggregate counts. ![Institutions](docs/institution.png)

[Release report](REPORT.md) · [Pitch and demo](docs/pitch.md) · [Architecture](ARCHITECTURE.md) · [Security](SECURITY.md) · [Roadmap](ROADMAP.md)

## How it works

```mermaid
graph LR
 Public[Public snapshots] --> App[Browser]
 CSV[Aggregate tables or demo] --> App
 App --> Reports[Market reports]
 Text[Redacted document] --> Local[Private tab memory]
 Local --> Plan[Career GPS]
```

## Build

Use Node 20.19+ on 20.x or 22.13+. From the repository folder run

```sh
npm ci
npm run doctor
npm run dev
```

Run `npm test` and `npm run build` to create dist and SkillSignal.html. Run `npm run test:browser` with Edge or set BROWSER_CHANNEL to chrome. Use npm.cmd in Windows PowerShell if necessary.

Push main or master to publish Pages. Select GitHub Actions in Pages settings if required. A v-prefixed tag publishes the HTML and ZIP. Run `npm run refresh:jobs` for job openings alone. The scheduled Pages build refreshes public inputs monthly. Run `npm run refresh` and rebuild to update a local copy.

## Honest limitations

Demo skill counts and scenarios are synthetic. Public indicators provide context. Forecast ranges are approximate. Production use requires verified, refreshed vacancy, supply and training records. OCR is English only. Matching can miss requirements. No employment guarantees.

[User guide](docs/guide.md) · [Sources and methods](docs/methodology.md) · [Video](docs/SkillSignal-demo.mp4)

## Contributing and license

Read [Contributing](CONTRIBUTING.md). Original code uses [MIT](LICENSE). Third-party notices are included in the build.
