# Data dictionary and methodology

## Published India dashboard

India · PMKVY training and certification

Ministry of Skill Development and Entrepreneurship, Government of India. Redesigning of PMKVY Courses, PIB Delhi, 10 August 2026. Annexures I and II. https://www.pib.gov.in/PressReleasePage.aspx?PRID=2297203

PIB reuse conditions https://www.pib.gov.in/content/3604_2_CopyrightPolicy.aspx?lang=1&reg=6 require acknowledgement and accurate, non-misleading reproduction. Third-party work excluded. Checked 14 December 2026. Reshaped as state and sector CSVs with normalised labels. FY 2023–24 through 30 June 2026. FY 2026–27 covers April through June only. No state-by-sector table.

Lakshadweep is absent. FY 2024–25 state rows sum to 2,038,199 trained, 120 below the 2,038,319 published total. No adjustments made.

India · Jobspiq, Skills demand India

Source https://github.com/jobspiq/jobspiq-public. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/

https://github.com/jobspiq/jobspiq-public/blob/main/data/2026-11-01/skills-demand-india.csv

https://github.com/jobspiq/jobspiq-public/blob/main/data/2026-12-01/skills-demand-india.csv

Retrieved 14 December 2026. Two national 30-day samples of technology postings tagged by skill. Original aggregate rows retained. Percent changes, sorting and curriculum mapping by SkillSignal. Coverage depends on publisher collection. No state breakdown or claim of representativeness. No endorsement implied.

National PMKVY cards sum sectors for the last complete financial year. Never add state to sector counts. Certification can follow training in another year. Neither count measures workers available for hire.

Jobspiq share is the publisher’s percentage of sampled technology postings mentioning each skill. A posting can carry many skills. Growth compares counts on 1 December and 1 November using November as denominator. Missing observations are excluded from growth rankings. Changes may reflect collection coverage. Two observations cannot support seasonal fitting. No individual listings were scraped. Underlying job board coverage was not independently audited.

My Skills compares catalogue matches. Target roles use O*NET technology terms, with Database Architects (15-1243.00) as a proxy for Data Engineer. Counts remain national across roles. A job description overrides the role list. Practice sequences are suggestions.

The supplied research inventory guided source selection. ITI enrolment, AISHE, payroll and labour surveys use different populations. None is a substitute for comparable skill supply. Unverified downloads and individual posting dumps were excluded.

## Local CSV

One UTF-8 row represents one monthly aggregate. Start with Import data → Download empty CSV template. Headers are case-insensitive. Every supplied column is required on every row.

| Column | Meaning |
| --- | --- |
| month | Calendar month YYYY-MM from 1900-01 through 2099-12 |
| region | State, province or administrative area |
| industry | Employer sector |
| occupation | Role family |
| skill | Skill label |
| demand | Count of skill requirements in openings |
| supply | Count of available skill matches |
| country | Optional country or economy |
| city | Optional locality within region |
| capacity | Optional number of training seats in that month |

Use unique keys across month and all location, industry, occupation and skill labels. Labels are 1–80 characters without control characters or formula prefixes. Counts are nonnegative whole numbers up to nine digits. Quote commas. Keep files under 25 MB and 250,000 rows. No individual records.

```csv
month,region,industry,occupation,skill,demand,supply,country,city,capacity
```

## Measures and assumptions

These metrics require an uploaded table. Each role can contribute to several skills. Totals count matches, so summing across skills can double count people and openings. Coverage is 100 × supply / demand. A gap equals demand minus supply. Negative gaps indicate surplus. Headline changes compare the previous available month. A percentage point is a subtraction of percentages. Growth compares the first and last available observations. Undefined baselines display Not available. Missing or asynchronous reports distort comparisons. Quarter mode takes each quarter’s last observation.

The scenario adds rounded supply × selected percentage to supply with demand fixed. A seat is assumed to produce one additional match. It does not estimate attrition, timing, new demand or effects on other skills. Transition scores divide the number of shared occupations by the number of distinct occupations across both skills. They describe overlap in the filtered data. They provide no evidence of actual career moves.

## Institutional comparison

Use a separate UTF-8 file under 500 KB with exactly two headers, **skill,count**. Use unique case-sensitive skill labels and whole counts from 5 to 99,999,999. The minimum is a screening rule. Institutions remain responsible for anonymising and suppressing small groups before import.

```csv
skill,count
```

Only overlapping labels enter either denominator. For each skill, subtract the cohort share of all reported matches from its share of demand and express the result in percentage points. One person can contribute to multiple skill counts. A single shared skill yields zero difference, so compare multiple skills. Absent labels are unknown.

## Forecast and evaluation

With 24–36 consecutive months, additive Holt-Winters estimates a level, trend and twelve month-of-year effects. Initial annual means estimate a monthly trend. Fixed level, trend and seasonal smoothing factors are 0.35, 0.12 and 0.25. An illustrative band uses ±1.96 × residual RMS × √(1 + 0.35 × (horizon − 1)). It is a heuristic and has no validated 95% coverage. Short or irregular histories of at least three points use least squares against elapsed months and an approximate Student t interval for the mean. The small-sample table uses a conservative multiplier beyond 12 observations. Values are rounded and clipped to zero.

For a continuous series of at least 24 months, compare seasonal smoothing with a damped trend using up to 12 past one-step absolute errors. Ties or no holdout favour Holt-Winters. Damping is 0.9 with level and slope updates of 0.45 and 0.12. Its error band uses the same horizon multiplier. This process selects a model independently at each evaluation origin. Selection targets short-term error, which may sacrifice longer-range performance.

### Public benchmark

Run `node --import tsx scripts/benchmark.mjs --origins` to reproduce each prediction on the bundled US BLS JOLTS total nonfarm job openings series (seasonally adjusted, FRED JTSJOL through October 2026). Convert thousands to counts before rounding predictions. Each horizon has 24 rolling origins, targeting November 2024 through October 2026. Use only the 24–36 consecutive months ending at each origin. Select between Holt-Winters and damped trend by one-step absolute errors within that window (up to 12 internal splits, ties to Holt-Winters). Exclude zero targets and mismatched calendar horizons.

Each cell gives MAPE / sMAPE in percent, lower is better. Average the absolute error divided by the actual value for MAPE or by the mean of the absolute actual and predicted values for sMAPE. Multiply by 100.

| Months ahead | Selected model | Last value | Same month last year | Equal blend of model and last value |
| --- | --- | --- | --- | --- |
| 3 | 3.41 / 3.45 | 3.51 / 3.52 | 7.16 / 6.86 | 3.46 / 3.48 |
| 6 | 4.63 / 4.72 | 3.86 / 3.87 | 7.16 / 6.86 | 3.78 / 3.82 |
| 12 | 6.09 / 6.13 | 7.16 / 6.86 | 7.16 / 6.86 | 5.71 / 5.59 |

The selected model loses to persistence at six months. Both baselines coincide at twelve months. A fixed 50/50 average dampens extrapolation and improves six and twelve months here, but loses to the model at three months. We did not optimise weights on these periods. The blend is an experiment only. The previously reported periods overlap and use revised data. Fresh observations are needed for independent confirmation. These results cannot establish accuracy for Indian vacancies, local skills or private imports. Generated series only exercise the code. Live refreshes can change the displayed results.

## Occupational matching

Text normalisation, word boundaries and a limited synonym dictionary identify potential skills. For occupational retrieval each known technology has binary term frequency and weight 1 + log((1 + occupation count) / (1 + occupations containing the term)). Cosine similarity retrieves up to four occupations with at least two shared technologies, or one for a one-term query. Matches can miss skills, confuse synonyms and ignore negation. Manual edits affect market comparison only. There is no proficiency, eligibility or hiring score.

## Career GPS and limitations

For a selected role or job, order missing market skills by demand. Without a target, use up to three missing skills. A depth-first traversal adds prerequisites before each goal once, skipping selected skills. Completing a step counts as a self-reported match. The prerequisite links are editorial suggestions. Each of the 120 catalogue skills has a linked free study resource or reference and a practice task. External providers may change terms or charge separately for certificates. Unknown uploaded skills use a practice prompt.

Job analysis checks comma-, semicolon-, bullet- and line-separated segments for recognised market labels or O*NET terms. It skips segment counting above 150 segments or 500 market labels. Unmatched segments may contain no requirements, and matched segments may still hide additional ones. Missing market data never proves a candidate meets a requirement. English OCR can misread scans. The US occupational vocabulary and selected Indian references cannot represent every country or profession.

## Provenance

- The [World Bank indicator](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.UEM.TOTL.ZS) reports modelled ILO unemployment as a percentage of the labour force. We remove aggregate regions and missing values. The bundled 2025 snapshot includes 182 economies.
- Adapted [O*NET 30.3 software examples](https://www.onetcenter.org/dictionary/30.3/text/software_skills.html) and occupation titles from the US Department of Labor, Employment and Training Administration under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The filter retains both hot and in-demand flags, producing 459 profiles. No endorsement is implied.
- [PLFS](https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2057970) and [NCS](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2088563) are manually cited snapshots. NCS mobilisation is cumulative. PLFS usual-status unemployment and ILO estimates use different populations and methods.
- Programming illustrates a limited link to [ESCO](https://esco.ec.europa.eu/en/classification/occupation), [India NCO 2015](https://dge.gov.in/dge/sites/default/files/2023-07/National_Classification_of_Occupations_Vol_I-2015.pdf) and the [SSC/Q0508 curriculum](https://www.nqr.gov.in/sites/default/files/SSCQ0508%20Junior%20Software%20Developer%20%20.pdf). Career GPS also links selected skills to related NCO occupations and families. These links are illustrative. No equivalency or certification is inferred. Full ESCO, NSQF and NCO crosswalks are outside this snapshot.
- India covers 28 states and 8 union territories. Missing observations stay grey. Rebuild the adapted map with `node scripts/india.mjs` from the pinned source listed below.

## Reference snapshot register

Public reference snapshots · 13 December 2026

PIB India · PLFS usual status age 15+, July 2023–June 2024, published September 2024 and December 2025. NCS vacancies mobilised 1 January–15 December 2024. Reproduction under PIB policy https://www.pib.gov.in/content/3604_2_CopyrightPolicy.aspx?lang=1&reg=6 (third-party content excluded).

https://www.pib.gov.in/PressReleasePage.aspx?PRID=2196924

https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2057970

https://www.pib.gov.in/PressReleasePage.aspx?PRID=2088563

World Bank WDI / ILO · 2025 estimates, release 11 November 2026 · CC BY 4.0

https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS

https://data.worldbank.org/indicator/SL.UEM.1524.ZS

https://data.worldbank.org/indicator/SL.TLF.CACT.ZS

O*NET 30.3 · retrieved December 2026 · US Department of Labor, ETA. Selected technology tags, strongest importance items, job zone and degree of automation. Adapted under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · no endorsement.

https://www.onetcenter.org/dl_files/database/db_30_3_text.zip

US BLS · public domain https://www.bls.gov/opub/copyright-information.htm

2025–35 employment projections at parent SOC level https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm

December 2000–October 2026 seasonally adjusted total nonfarm openings, thousands, JTSJOL, via Federal Reserve Bank of St Louis https://fred.stlouisfed.org/series/JTSJOL

India map · © OpenStreetMap contributors https://www.openstreetmap.org/copyright via https://github.com/Vardhan-Systems/vardhan-maps/tree/37c987d00ec536643a894270357e2185097aa48e retrieved 13 December 2026. Projected and rounded paths in public/data/india.json remain under ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/ . Approximate boundaries for illustration only.

[Minishlab Potion-base-2M](https://huggingface.co/minishlab/potion-base-2M), MIT, 13 December 2026. Converted from model.safetensors and tokenizer.json via node scripts/quantize.mjs DIRECTORY. English WordPiece approximation, per-token int8 scaling and normalised mean pooling. Only model weights are cached. Cosines are similarities, never probabilities.

## U.S. job openings forecast

The [BLS public API](https://www.bls.gov/developers/) provides [JTS000000000000000JOL](https://api.bls.gov/publicAPI/v1/timeseries/data/JTS000000000000000JOL), a national, seasonally adjusted monthly estimate of total nonfarm job openings. The 13 December 2026 snapshot ends in October 2026. The latest observation may be preliminary. [BLS public domain policy](https://www.bls.gov/opub/copyright-information.htm) applies.

Multiply source values in thousands by 1,000. Validate the series ID, months and values, reject gaps or stale responses, and prepend older observations from [FRED JTSJOL](https://fred.stlouisfed.org/series/JTSJOL). The chart displays the last year and the next 6 or 12 months, using up to 36 months for model selection. Forecasts use the same candidate models and heuristic bands as the skill planner. Backtests use up to 24 historical origins at each horizon. They use revised series, so they do not reproduce the information available at original publication. Counts measure openings, not hires or individual skill demand. Do not apply the forecast to Indian regions or individual careers.

Importing a structured document converts its table into delimited rows in the browser before applying the same checks as CSV. Only use aggregate files. Verify the preview and row count against the original.

## India staffing snapshots

India · public administration · Indian Administrative Service (IAS)

Ministry of Personnel, Public Grievances & Pensions via Press Information Bureau, Government of India. Retrieved 13 December 2026. IAS authorised strength and officers in position on 1 January in 23 comparable single-state cadres. Joint and reorganised cadres excluded. Data transcribed from ministry tables by matching cadre names and IAS columns, with spaces normalised. No observations interpolated. Authorised strength includes reserves. Unfilled posts measure a staffing gap and do not count recruitment advertisements, hires, or skills.

2021 observation, published 23 March 2022 · https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=1808722&lang=2&reg=48

2024 observation, Annexure A, published 12 December 2024 · https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2083818&lang=2&reg=48

2025 observation, Annexure A, published 25 March 2026 · https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2244918&lang=2&reg=48

PIB reproduction terms https://www.pib.gov.in/content/3604_2_CopyrightPolicy.aspx?lang=2&reg=6 allow accurate reproduction with prominent attribution, excluding third-party material and misleading or derogatory use. This applies to the ministry releases above. No third-party exhibits included.

The Forecast view reads public/data/ias.json separately from the selected skill market. Subtract in-position officers from authorised posts and compare 2024 with 2025. The January 2027 forecast is a two-year persistence example using the 2025 count. That count was published in March 2026. There is no observed target yet. Missing years preclude monthly analysis.
