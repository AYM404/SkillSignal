# Using SkillSignal

## Your own skills

1. Open SkillSignal.html in a recent desktop browser or open the hosted site. Select **My Skills** in the navigation or under More. Choose a country and region. Cities appear after choosing the region. Pick a target occupation to narrow the comparison.
2. Remove your name, contact information and identifiers. Paste skills or short résumé text and select **Find skills**. Selecting a TXT, DOCX, PDF, JPEG or PNG starts analysis immediately. The limit is 5 MB, 15 PDF pages and 80,000 extracted characters. English OCR runs offline on images and PDF pages without selectable text. Check the result, especially on mixed pages, low-quality scans and multi-column layouts. Use unlocked files.
3. Review the matched chips. Toggle skills to correct guessed matches. A score of 2 / 4 means two recognised skills out of four target skills. That fraction refers to the selected market and occupation. O*NET results use terms from the most recent document scan.
4. Switch to **Job description** and paste public job requirements. Select **Compare job**. Check the list of recognised skills, the ones outside your filters and the warning about text without matches. The number of text segments is not the number of job requirements. Check the original posting for overlooked details. Remove the job to return to the broader market.
5. Scroll to **Your learning route**. Complete prerequisite steps first. Mark completed tasks using the numbered controls, then check the next step. Verify course availability before following an external link. Links open a separate website and carry no skill input. Course availability, fees for credentials and eligibility may vary.
6. To keep progress, choose **Save or restore progress**, enter a unique passphrase of 10 or more characters and select **Save file**. Keep the encrypted .signal file and passphrase separately. In a future session choose the same market, type your passphrase and open **Restore file**. It replaces current selections. The file contains only selected labels, target role and completed steps. There is no passphrase recovery.
7. Select **Clear all** before handing over a shared device. Navigating away from My Skills discards the personal comparison. Clearing the app leaves any downloaded files on your device.

## Market tools

- **Overview** compares observed skill counts. The time control sets the display window. Use keyboard arrows on the chart to inspect individual months.
- **Skill explorer** searches skills and roles. Sort by gap or growth. Each row can open a forecast.
- **Forecast** offers six or twelve months. Uncheck extended training to fit just the displayed history. Review test error and the limitations before making decisions.
- **Regions** starts with three high-demand regions. Select Show all to reset. In India, select any combination of the 28 states and 8 union territories using the map or the name buttons. The comparison table and CSV use that selection. Colours follow the main filters. Use Show all after a single-region filter. Uploaded data only covers the regions it contains.
- **Recommendations** models how many additional matches a training scenario would require. Explore transitions via shared occupations. Simulated supply may exceed capacity.
- **Institutions** shows an illustrative group by default. For your own comparison use the cohort template. Supply only aggregate skill counts with at least five per skill, never student rows or identifiers. A larger demand share suggests a curriculum topic to investigate. Clear the cohort or leave the view to remove it.
- **Global data** shows published national estimates separately from demo markets. Change the economy to compare contexts. In the India demo, choose Compare all 36 regions to open the full map.
- **Import data** validates aggregate records. Imported data resets on reload. **Export CSV** downloads filtered observed rows. The methodology page exports the entire active country dataset. Downloaded files remain on disk.
- **Download PDF report** saves a single-page market snapshot with current filters, monthly counts, top skills and a forecast where available. It uses a raster image, so use the interactive tables for accessible text. Hosted demo views support **Copy market filters**. The URL can include an exact public skill or role and chart settings. Partial or private searches are omitted. Enter only public search terms. The share action is unavailable for local uploads, personal comparisons and cohorts.
- Use the language and theme icons in the header. Hindi covers navigation, primary controls and core guidance. Technical terminology, many explanations and imported labels remain in the source language.

## Privacy limits

The app stores no résumé, skill profile or aggregate CSV in local storage, cookies, IndexedDB, a URL or the offline cache. The hosted app caches only static application assets. Files you choose, clipboard history, downloads, shared displays, browser extensions, device backups and managed browsers are outside SkillSignal’s control. Anyone using the same unlocked screen can see active results. Use separate device profiles for stronger isolation. A static hosting provider may see ordinary requests for assets and public demo URLs. Use the standalone file offline to avoid hosting requests.

## Version 4 shortcuts

Choose Student, College or Policymaker above the page title. The menu changes order. Press ? for help or / in Skill explorer to focus search. The language menu includes draft Tamil, Telugu, Marathi and Bengali core labels.

Use Start 60-second demo to follow Priya. Pause to change sample skills. The final button opens a fresh private path in Pune. No example is inserted into your personal skill history.

Use Ask the market with a supported sector, region and intent. Check the echoed labels. Try “Compare Python demand in Karnataka and Maharashtra”, “Top 3 skills in Bengaluru” or “Which skills are growing fastest in Karnataka for manufacturing?” “All states by demand” covers 28 Indian states. “All union territories by demand” covers 8, and “Compare all regions” includes both groups. In the bundled catalogue, “AI” on its own refers to the Data & AI family. Use the filters to set the time range and country. The parser supports market labels and common English phrasing. Check the scope and simplify the wording if a term is unsupported. Switch on local suggestions before scanning English text. Suggestions use up to 60 segments in the first 12,000 characters. They require manual review.

Import data can map seven to ten existing aggregate columns to the template. Remove extra columns before import. Validate and review the first record. Use Institutions for the separate two-column cohort file.

Choose training seats or available supply in Recommendations. The policy briefing compares gaps with current capacity. Early warnings require three consecutive positive monthly increases in demand above the change in supply. A curriculum report compares shares. A student PDF includes suggested curriculum topics only.

## Importing a table

Choose **Import data** at the top, or the upload icon on phones. Use one row per month, region, industry, occupation and skill. Use these headers in any order.

```csv
month,region,industry,occupation,skill,demand,supply
2026-01,Delhi,Technology,Data Engineer,SQL,55,36
```

This example is synthetic. Add country, city and capacity if available. Map alternate headings using **Connect your data**. Check the preview and number of records before **Apply data**. A reload restores the demo. For programme comparisons choose **Institutions → Import cohort** with just skill and count. Suppress groups smaller than five. Keep individual details out of both tools.

- Excel XLSX or XLS uses the first worksheet, which must be visible. Put headers first, avoid merged cells and paste formulas as values. Use YYYY-MM or date cells.
- Word supports a single DOCX table or delimited paragraphs. Legacy Word 97–2003 DOC support is limited to simple text and table cells. Convert older, encrypted or complex files to DOCX or CSV.
- Text PDF supports one aligned or delimited table per page. Repeat the same header and keep each row on one line. Remove surrounding prose, titles and footers. Image-only reports should be exported to a spreadsheet first. Scanned résumés are handled separately in My Skills.
- Use at most 5 MB per office document or PDF, 15 PDF pages, 25 MB of converted CSV and 250,000 market rows. The cohort table must fit in 500 KB after conversion. Check totals after import because document layout can affect extraction.

## Public job openings

Open **Forecast → U.S. job openings** or **More → Job openings**. Check the observation month as well as the retrieval date. **Refresh from BLS** contacts only the fixed public series. It leaves filters and uploads out of the request. If the request fails, the last valid data remains visible. Live updates last until leaving this view. The standalone HTML shows its bundled snapshot.
