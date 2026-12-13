# SkillSignal

[Try the web app](https://skillsignal-india-2026.jollyattic32.chatgpt.site) · [Download the offline HTML](https://skillsignal-india-2026.jollyattic32.chatgpt.site/SkillSignal.html) · [GitHub Releases](../../releases/latest)

[![CI](docs/ci.svg)](.github/workflows/check.yml) ![Offline](docs/offline.svg) ![MIT](docs/mit.svg)

Compare what employers need with what people know, then choose a learning or training priority.

Students need a next step. Colleges need to see curriculum gaps. Planners need to know whether training capacity is enough. SkillSignal lets all three explore the same evidence without an account.

## Try it

Open the web app above or download SkillSignal.html from the hosted download above or from Releases once a GitHub tag is published. Extract any ZIP first. Double-click the file in a current desktop browser. On Windows choose Open with Edge. On macOS use `open SkillSignal.html`. On Linux use `xdg-open SkillSignal.html`.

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
 CSV[Aggregate CSV or demo] --> App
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

Push main or master to publish Pages. Select GitHub Actions in Pages settings if required. A v-prefixed tag publishes the HTML and ZIP. The scheduled Pages build refreshes public inputs monthly. The independent Sites deployment is a dated snapshot. Run `npm run refresh` and rebuild to update a local copy.

## Honest limitations

Demo skill counts and scenarios are synthetic. Public indicators provide context. Forecast ranges are approximate. Production use requires verified, refreshed vacancy, supply and training records. OCR is English only. Matching can miss requirements. No employment guarantees.

[User guide](docs/guide.md) · [Sources and methods](docs/methodology.md) · [Video](docs/SkillSignal-demo.mp4)

## Contributing and license

Read [Contributing](CONTRIBUTING.md). Original code uses [MIT](LICENSE). Third-party notices are included in the build.
