# SkillSignal · Public data update

## What the release contains

- Published India training and certification by year, state and sector from PMKVY.
- National Indian tech skill rankings and sample changes from Jobspiq.
- Public-data tour, source register, skill planning, comparison map and offline downloads.
- Institutions opens without a cohort. Import aggregate counts to calculate a comparison.
- Local monthly imports retain forecasting, gap reports and training scenarios. The public skill series is too short for a defensible India forecast.

## Data boundaries

The application does not generate market or student observations. Automated tests create isolated inputs to exercise the importer. They are excluded from hosted and standalone builds. User uploads are unverified. Forecasts and scenarios are estimates based on inputs.

Lakshadweep is missing. The FY 2024–25 state total differs from the published aggregate by 120 trainees. The most recent PMKVY year is incomplete. Jobspiq is a national technology sample. See [methodology](docs/methodology.md) and [NOTICE](NOTICE).

## Release checklist

1. Check the [verification record](docs/verification.md) and inspect the standalone HTML offline.
2. Review coverage, attribution, missing fields and the [presentation](docs/pitch.md).
3. Approve publication separately. Local changes do not change GitHub Pages.
4. After publication, check the test matrix, deployment, public landing page and offline release download. GitHub release assets require a tagged build.
