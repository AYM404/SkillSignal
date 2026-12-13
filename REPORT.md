# SkillSignal 4.1.0 · Delivery report

[Open the live app](https://aym404.github.io/SkillSignal/) · [Demo script](docs/pitch.md) · [Evidence](docs/methodology.md) · [Security](SECURITY.md)

The app is published on [GitHub Pages](https://aym404.github.io/SkillSignal/). A fresh browser loaded all nine views, ran a query and opened the [36-region comparison](https://aym404.github.io/SkillSignal/?compare=#regions). The comparison also reloaded offline after the cache was ready. The standalone HTML works separately without a connection.

## Regional and reliability checks

- The illustrative India dataset covers all 28 states and 8 union territories. Select groups or individual regions. The national indicators in Global data remain separate.
- Ask the market ranks measures across supported labels, explains unmatched constraints and accepts multiple locations. It uses local rules.
- The 36-month demo contains 210,240 records stored in 5,840 compact series. The full CSV round trip is tested. Edge on this development machine reported 7.89 MiB of retained overview JavaScript heap before and 5.85 MiB after the change with forced garbage collection. This excludes browser overhead, external buffers and peak memory. Recheck with `node scripts/measure.mjs` after a build.
- The automated browser checks cover all nine views, uploaded data, questions, mobile layouts, keyboard map selection, local documents, exports and offline use. They cannot guarantee availability on every network.

## Delivery checklist

- [x] Packaging. Node setup check, development-only packages, CI, Pages, release HTML and ZIP. The portable file is about 13.9 MB. Build warnings for local OCR, PDF and model chunks are expected.
- [x] First use. Skippable six-step Priya walkthrough, source chip, keyboard help, desktop and mobile navigation, automated axe checks on the light and dark overview.
- [x] Evidence. Published Indian snapshots, national ILO estimates via WDI, O*NET attributes and BLS projections, public time-series benchmark and mapped aggregate CSV preview.
- [x] Matching. Direct terms and aliases, TF-IDF occupation matches and opt-in English Potion embeddings. No model download or API key is needed after the offline file is saved.
- [x] Learning. Versioned 120-skill catalogue with families, prerequisites, reference links and practice prompts. Career GPS shows the next action, practice effort and progress. Saving progress is opt-in and encrypted.
- [x] Planning. Student, College and Policymaker modes, summary and PDF outputs, share links, early alerts, supply and seat scenarios, regional comparisons, demand heatmaps and draft additional languages.
- [x] Quality. Tests, screenshots, two-minute video, pitch and rehearsal notes, model and data cards in Data & methodology, architecture, roadmap, citation and responsible-use notes.

## How to read the data

**Published snapshots** include PLFS participation and unemployment for India, Maharashtra unemployment, NCS vacancies mobilised during a historical period, WDI unemployment and participation, US occupational profiles and US openings. These describe different populations. Dates and licences are in [NOTICE](NOTICE).

**Synthetic** monthly skill counts, training capacity, geographic trends, Priya and the default institutional cohort are examples. **Your data** is a user-supplied aggregate CSV with unverified provenance. No survey unemployment rate is converted to a skill count. The student comparison does not alter market totals.

[Forecast checks](docs/methodology.md#public-benchmark) use US BLS JOLTS through October 2026. The model had lower MAPE than the last-value baseline at three and twelve months. The baseline performed better at six months. Intervals are heuristic. Current US automation context and changes in demand cannot predict job loss.

## Scope and unresolved items

- The [PIB terms](https://www.pib.gov.in/content/3604_2_CopyrightPolicy.aspx?lang=1&reg=6) permit reuse of PIB material with conditions. This differs from a blanket open-data licence. Indian releases stay pinned to verified periods. Refresh validates them and requires review if their structure changes. Production city or skill estimates need new, authorised inputs.
- No redistribution-cleared, representative vacancy dump was established for this release. Scraped job boards were excluded. The public benchmark is a survey series. The occupational outlook uses BLS parent SOC projections. Technology coverage and Indian NCO, ESCO and SSC examples remain partial. Overlap links show shared roles, not recorded transfers.
- Local English sentence vectors use a compact static model. Confidence is displayed as evidence type or similarity. It is not calibrated. Ask the market recognises known English labels and ranking intents. No remote LLM, key field, voice service, accounts, tracking or personal cloud storage was added. Those would require a separate privacy decision.
- Some resources are general learning libraries and supervised practice prompts. Links require internet. Course availability can change. Estimated practice time does not measure competence. A PDF contains curriculum topics that may imply interests. Review it before sharing.
- Navigation and core translations for Tamil, Telugu, Marathi and Bengali await native review. Technical labels, report text and some validation messages remain English. Axe is not WCAG certification. Browser tests used desktop Edge with resized viewports. Physical devices, assistive technology, task timings and real student outcomes still need independent evaluation.
- The user-requested 9.3 rating and task-time goals have no measured basis yet. Prioritise moderated trials over a self-assigned score.

## Manual checks

1. Share the public URL. Open a new private window and start the 60-second demo. Pause, change the sample skills and finish in Pune. Test a shared forecast link in another tab.
2. In My Skills use redacted sample text, toggle related skills before scanning and compare a job containing an unknown skill. Check the missing-text notice. Complete a milestone and try the 90-day PDF. Save and restore an encrypted .signal file only on a trusted device.
3. In College mode download the cohort template. Import aggregate counts for at least two matching labels. Check percentage-point differences and the curriculum PDF.
4. In Policymaker mode choose a region and industry. Compare the policy brief with Recommendations. Change supply and seats separately. Open Regions for city and sector heatmaps.
5. In Forecast compare all three horizons. In Global data change economy and occupation. Check the source register and benchmark. Try a market question such as “Which skills are growing fastest in Karnataka for manufacturing?”
6. No external data downloads are required. For your own official records, use Upload CSV and the [dictionary](docs/methodology.md#local-csv). Keep files local. Review the mapping, then apply. Reload to discard. To update the bundled reference, use npm run refresh with internet and rebuild. Public endpoints may rate-limit requests. If an assertion fails, investigate before replacing the snapshot. Verify the NOTICE dates and benchmark after any refresh.
7. From source run npm ci, npm run doctor, npm test, npm run build and npm run test:browser. Use Edge or set BROWSER_CHANNEL to chrome. Open SkillSignal.html with networking disabled. Put it and the demo video on a USB drive.
8. Open the live link in a private window. After edits, verify the Publish SkillSignal workflow on main.
9. Play docs/SkillSignal-demo.mp4 or regenerate with npm run video. Rehearse [the three-minute pitch](docs/pitch.md). No live network is needed for the demonstration.
