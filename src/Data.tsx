import { tableFile, acceptTables } from './data/table'
import Papa from 'papaparse'
import { fields } from './data/mapping'
import { tr } from './language'
import MarketWorker from './data/csv.worker?worker&inline'
import { useState } from 'react'
import { Download, FileSpreadsheet, RotateCcw, Upload } from 'lucide-react'
import { download, maxBytes } from './data/csv'
import { monthLabel, number, unique, type RecordRow } from './data/market'
import { Modal } from './ui'

function Template({ emptyRows }: { emptyRows: RecordRow[] }) {
  return (
    <button className="text-btn" onClick={() => download(emptyRows, 'skillsignal-empty-template')}>
      <Download size={15} />
      {tr('Download empty CSV template', 'नमूना CSV डाउनलोड करें')}
    </button>
  )
}

export function UploadDialog({
  close,
  emptyRows,
  apply,
  uploaded,
}: {
  close: () => void
  emptyRows: RecordRow[]
  apply: (data: RecordRow[] | null) => void
  uploaded: boolean
}) {
  const [error, setError] = useState('')
  const [ready, setReady] = useState<RecordRow[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [columns, setColumns] = useState<string[]>([])
  const [mapping, map] = useState<string[]>([])
  const [original, keep] = useState<File>()
  async function load(file: File, mapped?: string[]) {
    if (!mapped) {
      keep(undefined)
      setColumns([])
    }
    setReady(null)
    setError('')
    setBusy(true)
    try {
      if (!mapped) file = await tableFile(file)
      if (file.size > maxBytes) throw new Error('This file exceeds 25 MB. Choose a smaller file.')
      if (!mapped) {
        const head =
          Papa.parse<string[]>(await file.slice(0, 4096).text(), {
            delimiter: ',',
            preview: 1,
            skipEmptyLines: 'greedy',
          }).data[0] ?? []
        if (head.length >= 7 && head.length <= 10) {
          keep(file)
          setColumns(head)
          map(head.map((k) => (fields.includes(k.trim().toLowerCase()) ? k.trim().toLowerCase() : '')))
        }
      }
      const worker = new MarketWorker()
      try {
        setReady(
          await new Promise<RecordRow[]>((resolve, reject) => {
            worker.onmessage = ({ data }) =>
              data.error ? reject(new Error(data.error)) : resolve(data.rows)
            worker.onerror = () => reject(new Error('Cannot parse this file. Please use a smaller CSV.'))
            worker.postMessage({ file, mapping: mapped })
          }),
        )
      } finally {
        worker.terminate()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read this file.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal title={tr('Import market data', 'बाज़ार डेटा आयात')} close={close}>
      <p>
        {tr(
          'Use monthly aggregate skill counts only. Exclude personal and sensitive data. Refresh to clear the file.',
          'केवल मासिक कुल आँकड़े दें। निजी और संवेदनशील जानकारी न डालें। फ़ाइल हटाने के लिए पेज फिर लोड करें।',
        )}
      </p>
      <label className="file-input">
        <FileSpreadsheet size={25} />
        <strong>{tr('Choose a file', 'फ़ाइल चुनें')}</strong>
        <span>
          {tr('Excel · PDF · Word (5 MB) · CSV (25 MB)', 'एक्सेल · PDF · वर्ड (5 MB) · CSV (25 MB)')}
        </span>
        <input
          type="file"
          aria-label="Choose a market data file"
          accept={acceptTables}
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void load(file)
            e.target.value = ''
          }}
        />
      </label>
      <p>
        {tr(
          'Use the first Excel sheet, one Word table or a text PDF with the same header on each page. Use My Skills for résumés.',
          'पहली एक्सेल शीट, एक वर्ड तालिका या हर पेज पर समान हेडर वाली टेक्स्ट PDF चुनें। बायोडाटा मेरे कौशल में डालें।',
        )}
      </p>
      {busy && <progress aria-label="Reading table" />}
      {original && (
        <details open={!!error}>
          <summary>{tr('Connect your data · map columns', 'कॉलम मिलाएँ')}</summary>
          <div className="mapping">
            {columns.map((c, i) => (
              <label key={i}>
                {c}
                <select
                  disabled={busy}
                  value={mapping[i]}
                  onChange={(e) => {
                    setReady(null)
                    map(mapping.map((v, j) => (i === j ? e.target.value : v)))
                  }}
                >
                  <option value="">—</option>
                  {fields.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <button className="button" disabled={busy} onClick={() => load(original, mapping)}>
            {tr('Validate mapping', 'जाँचें')}
          </button>
        </details>
      )}
      {ready && (
        <p>
          {tr('Preview', 'पूर्वावलोकन')} · {ready[0].month} · {ready[0].region} · {ready[0].skill} ·{' '}
          {ready[0].demand} / {ready[0].supply}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {ready && (
        <p className="success" role="status">
          {number(ready.length)}{' '}
          {tr(ready.length === 1 ? 'valid record' : 'valid records', 'मान्य रिकॉर्ड')} ·{' '}
          {unique(ready, 'month').length}{' '}
          {tr(
            'months. Applying replaces the current dataset and resets filters.',
            'महीने। लागू करने पर मौजूदा डेटा बदलेगा और फ़िल्टर रीसेट होंगे।',
          )}
        </p>
      )}
      <p>{tr('Required columns', 'ज़रूरी कॉलम')}</p>
      <code>month,region,industry,occupation,skill,demand,supply</code>
      <p>
        {tr(
          'Optional columns include country, city and capacity. Use YYYY-MM and non-negative integers. Combine duplicate rows.',
          'वैकल्पिक कॉलम country, city और capacity हैं। YYYY-MM और शून्य या अधिक पूर्णांक दें। दोहराई गई पंक्तियाँ मिलाएँ।',
        )}
      </p>
      <Template emptyRows={emptyRows} />
      <div className="modal-actions">
        {uploaded && (
          <button className="button" onClick={() => apply(null)}>
            <RotateCcw size={15} />
            {tr('Restore public', 'सार्वजनिक डेटा वापस लाएँ')}
          </button>
        )}
        <button className="button primary" disabled={!ready || busy} onClick={() => apply(ready)}>
          <Upload size={15} />
          {busy ? tr('Checking…', 'जाँच जारी…') : tr('Apply data', 'डेटा लागू करें')}
        </button>
      </div>
    </Modal>
  )
}

export function Guide({ close }: { close: () => void }) {
  if (document.documentElement.lang === 'hi')
    return (
      <Modal title="त्वरित मार्गदर्शिका" close={close}>
        <p>? सहायता · / खोज · Esc बंद करें</p>
        <h3>बाज़ार चुनें</h3>
        <p>देश, क्षेत्र, उद्योग, पेशा और समय चुनें। गिनती चुनी अवधि के अंतिम उपलब्ध महीने की है।</p>
        <h3>करियर योजना</h3>
        <p>
          मेरे कौशल में लक्ष्य चुनें। निजी जानकारी हटाने के बाद बायोडाटा या कौशल डालें। पहचाने गए कौशल जाँचें और सुझाए गए
          चरण पूरे करें।
        </p>
        <h3>तुलना और रिपोर्ट</h3>
        <p>
          कौशल खोज से अनुमान खोलें। तीर कुंजियों से चार्ट पढ़ें। क्षेत्र चुनकर तुलना करें। CSV में मासिक रिकॉर्ड मिलते हैं। PDF में
          सारांश मिलता है।
        </p>
        <p>पूर्वानुमान केवल अनुमान हैं। सीमाओं के लिए कार्यविधि पढ़ें।</p>
      </Modal>
    )
  return (
    <Modal title="Quick guide" close={close}>
      <p>
        <kbd>?</kbd> Help · <kbd>/</kbd> Search in Skill explorer · <kbd>Esc</kbd> Close
      </p>
      <h3>Define your market</h3>
      <p>
        For imported monthly data, choose a region, industry, occupation and time window. Filters persist
        across views. Counts reflect the latest observed month in the window. Growth spans the first to
        last available months.
      </p>
      <h3>Plan a career</h3>
      <p>
        Open My Skills and choose a target occupation. Select skills or scan redacted text, then check
        your learning route. Save an encrypted progress file before leaving if you want to resume.
      </p>
      <h3>Follow a skill</h3>
      <p>
        Select a rising skill to inspect demand, supply and roles. Open its forecast for a 6 or 12 month
        projection. Focus a chart and use the arrow keys to read values.
      </p>
      <h3>Compare and export</h3>
      <p>
        In Regions, select one or more regions to compare. Export CSV downloads the underlying monthly
        records for your filters and current search or selection. Forecasts are excluded from CSV. Use
        the PDF icon for a summary. Institutions accepts aggregate skill counts only.
      </p>
      <p>Forecasts are estimates. See Data & methodology for assumptions and limitations.</p>
    </Modal>
  )
}

export function Methodology({
  data,
  emptyRows,
  reset,
}: {
  data: RecordRow[]
  emptyRows: RecordRow[]
  reset: () => void
}) {
  const months = unique(data, 'month')
  if (document.documentElement.lang === 'hi')
    return (
      <div className="methodology">
        <section className="card prose">
          <h2>डेटा स्रोत और दायरा</h2>
          <p>
            {data === emptyRows
              ? 'मासिक रिकॉर्ड उपलब्ध नहीं हैं। स्थानीय तालिका आयात करें।'
              : 'स्थानीय तालिका का स्रोत, तारीख और गुणवत्ता असत्यापित हैं। फ़ाइल हटाने के लिए पेज फिर लोड करें।'}
          </p>
          {data.length > 0 && (
            <p>
              {number(data.length * (data[0]?.samples ? 36 : 1))} रिकॉर्ड ·{' '}
              {unique(data, 'region').length} क्षेत्र · {unique(data, 'skill').length} कौशल ·{' '}
              {monthLabel(months[0])} – {monthLabel(months.at(-1)!)}
            </p>
          )}
          <Template emptyRows={emptyRows} />
          {data !== emptyRows && (
            <button className="text-btn" onClick={reset}>
              सार्वजनिक डेटा वापस लाएँ
            </button>
          )}
        </section>
        <section className="card prose">
          <h2>आँकड़े कैसे पढ़ें</h2>
          <p>
            माँग में नौकरी की कौशल आवश्यकताएँ और आपूर्ति में उपलब्ध कौशल गिने जाते हैं। एक व्यक्ति या पद कई बार गिना जा
            सकता है। अंतर माँग में से आपूर्ति घटाने पर मिलता है। ऋणात्मक अंतर अधिशेष है। अनुपात आपूर्ति को माँग से भाग देकर
            मिलता है।
          </p>
          <p>
            बदलाव पिछले उपलब्ध महीने से है। वृद्धि पहले और अंतिम उपलब्ध महीने के बीच है। तिमाही में अंतिम उपलब्ध महीना
            लिया जाता है। लापता महीनों से तुलना प्रभावित हो सकती है।
          </p>
        </section>
        <section className="card prose">
          <h2>पूर्वानुमान की मान्यताएँ</h2>
          <p>
            लगातार 24–36 महीनों पर होल्ट-विंटर्स और मंद प्रवृत्ति की तुलना करके कम त्रुटि वाला मॉडल चुना जाता है।
            छायांकित सीमा अवशिष्ट त्रुटि और अवधि के आधार पर एक असत्यापित अनुमान है। मॉडल प्रशिक्षण चार्ट से पहले शुरू हो
            सकता है। कम या अनियमित डेटा में कम से कम तीन महीने मिलने पर रेखीय रुझान और औसत की 95% विश्वास सीमा
            दिखाई जाती है। गिनती शून्य से नीचे नहीं जाती।
          </p>
          <p>
            पिछले आँकड़ों की जाँच में हर महीने नया मॉडल बनता है। शून्य वास्तविक माँग छोड़ी जाती है। मौसमी बदलाव, नीतियाँ
            और आर्थिक झटके परिणाम बदल सकते हैं। नौकरी की गारंटी नहीं है।
          </p>
        </section>
        <section className="card prose">
          <h2>निजता और सीमाएँ</h2>
          <p>
            केवल समेकित आँकड़े आयात करें। निजी जानकारी न दें। स्थानीय ब्राउज़र में गणना होती है। वास्तविक उपयोग के लिए
            नियमित रूप से सत्यापित रोज़गार और प्रशिक्षण डेटा, समान परिभाषाएँ, दोहराव और पक्षपात की जाँच और स्वतंत्र
            परीक्षण आवश्यक हैं।
          </p>
        </section>
      </div>
    )
  return (
    <div className="methodology">
      <section className="card prose">
        <h2>Data source and coverage</h2>
        <p>
          {data === emptyRows
            ? 'No local monthly records. Import aggregate demand and supply for local skill gaps.'
            : 'The current source is your local table. Its origin, collection date and quality have not been verified. Refresh the page to clear the file.'}
        </p>
        {data.length > 0 && (
          <p>
            {number(data.length * (data[0]?.samples ? 36 : 1))} records · {unique(data, 'region').length}{' '}
            regions · {unique(data, 'skill').length} skills · {monthLabel(months[0])} –{' '}
            {monthLabel(months.at(-1)!)}
          </p>
        )}
        <div className="actions">
          <Template emptyRows={emptyRows} />
          {data !== emptyRows && (
            <button className="text-btn" onClick={reset}>
              Restore public data
            </button>
          )}
        </div>
      </section>
      <section className="card prose">
        <h2>Reading the metrics</h2>
        <p>
          <b>Demand</b> counts skill requirements across openings. <b>Supply</b> counts available skill
          matches. One role or worker can contribute to several skills, so totals are neither unique
          vacancies nor unique people.
        </p>
        <p>
          <b>Skill gap</b> equals demand minus supply. Negative values indicate surplus.{' '}
          <b>Supply coverage</b> divides supply by demand. Changes in coverage are percentage points. Not
          available indicates insufficient observations or an undefined comparison.
        </p>
        <p>
          Filters select calendar months ending in the dataset’s latest month. Totals use the latest
          available observation for the selection or group. Headline changes compare the previous
          observed month. Growth rankings compare the first and last available observations. The
          quarterly chart shows the last available month per quarter.
        </p>
        <p>
          Missing months are skipped, and charts connect available observations. Incomplete coverage can
          distort comparisons. Suggested paths rank positive gaps. Career GPS adds prerequisite skills
          and skips those already selected. A job match only counts recognised skills. Check every
          requirement manually.
        </p>
      </section>
      <section className="card prose">
        <h2>Forecast assumptions</h2>
        <p>
          With 24–36 uninterrupted months we compare Holt-Winters with a 12-month cycle against a damped
          trend using one-step absolute errors. The lower-error model wins. Its illustrative band uses
          1.96 times the residual RMS with a growing horizon adjustment. It is uncalibrated. Training can
          extend beyond the visible chart. Backtests refit each month, skipping zero actuals. For shorter
          or irregular series with at least three monthly observations, a least-squares line fitted to
          demand against elapsed months projects the next 6 or 12 months. The linear model’s 95%
          confidence range estimates the mean trend using residual variation and a Student’s t critical
          value. Counts are rounded and clipped at zero.
        </p>
        <p>
          The linear model assumes a continuing linear trend with independent, normally distributed
          errors of constant variance. Seasonality, economic shocks, policy changes and data bias can
          invalidate it. Actual outcomes may vary much more than the displayed range. All forecasts are
          illustrative and cannot guarantee employment.
        </p>
      </section>
      <section className="card prose">
        <h2>Local data and production use</h2>
        <p>
          Use aggregate counts with seven required columns. Country, city and capacity are optional. Each
          combination of month, location, industry, occupation and skill must be unique. Data is
          processed in browser memory without an external service. Do not include personal or sensitive
          information.
        </p>
        <p>
          Production use requires verified, regularly updated labour-market and training data, consistent
          skill definitions, deduplication, bias checks and forecast validation against observed
          outcomes.
        </p>
      </section>
    </div>
  )
}
