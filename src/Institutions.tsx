import { tableFile, acceptTables } from './data/table'
import { brief } from './brief'
import { Course } from './Route'
import { useState, useEffect, useRef } from 'react'
import { GraduationCap } from 'lucide-react'
import { type Summary, number, percent } from './data/market'
import { tr, t } from './language'
import { parseCohort } from './data/cohort'

export function Institutions({
  skills,
  scope,
  quality,
}: {
  skills: Pick<Summary, 'name' | 'demand'>[]
  scope: string
  quality: string
}) {
  const [cohort, setCohort] = useState<Map<string, number> | null>(null)
  const sequence = useRef(0)
  function clear() {
    sequence.current++
    setCohort(null)
    setError(false)
  }
  useEffect(() => {
    window.addEventListener('pagehide', clear)
    return () => window.removeEventListener('pagehide', clear)
  }, [])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const counts = cohort ?? new Map<string, number>()
  const subset = skills.filter((s) => counts.has(s.name))
  const total = subset.reduce((sum, s) => sum + s.demand, 0)
  const reported = subset.reduce((sum, s) => sum + counts.get(s.name)!, 0)
  const comparison = subset
    .map((s) => ({
      ...s,
      count: counts.get(s.name)!,
      diff: 100 * (s.demand / total - counts.get(s.name)! / reported),
    }))
    .sort((a, b) => b.diff - a.diff)
  return (
    <>
      <section className="card prose">
        <div className="card-head tools">
          <h2>
            <GraduationCap size={19} /> {tr('Curriculum alignment', 'पाठ्यक्रम का मिलान')}
          </h2>
          <span className="badge">
            {cohort
              ? tr('Local cohort', 'स्थानीय समूह')
              : tr('Not available · import a cohort', 'उपलब्ध नहीं · समूह आयात करें')}
          </span>
        </div>
        <p>
          {tr(
            'Compare skill shares across a programme. Use aggregated counts of at least five per skill. Never include individual rows, names or IDs. Leaving this view clears the cohort.',
            'कार्यक्रम में कौशल के अनुपात की तुलना करें। प्रति कौशल कम से कम पाँच के समूह का योग दें। नाम, आईडी या व्यक्तिगत विवरण न डालें। पेज छोड़ने पर डेटा हटेगा।',
          )}
        </p>
        <div className="actions">
          <label className="button file-choice">
            {tr('Import cohort', 'समूह आयात')}
            <input
              aria-label={tr('Import cohort', 'समूह आयात')}
              type="file"
              accept={acceptTables}
              disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                const id = ++sequence.current
                try {
                  setBusy(true)
                  const table = await tableFile(file)
                  if (table.size > 500000) throw Error()
                  const text = await table.text()
                  if (id !== sequence.current) return
                  setCohort(parseCohort(text))
                  setError(false)
                } catch {
                  if (id === sequence.current) setError(true)
                } finally {
                  setBusy(false)
                }
              }}
            />
          </label>
          <a
            className="text-btn"
            download="cohort-template.csv"
            href={'data:text/csv;charset=utf-8,' + encodeURIComponent('skill,count\n')}
          >
            {tr('Download template', 'नमूना डाउनलोड करें')}
          </a>
          {cohort && (
            <button className="text-btn" onClick={clear}>
              {tr('Clear cohort', 'समूह हटाएँ')}
            </button>
          )}
        </div>
        <p>CSV · Excel · PDF · Word · skill, count</p>
        {busy && <progress aria-label="Reading cohort" />}{' '}
        {error && (
          <p className="error" role="alert">
            {tr(
              'File rejected. Use the two template columns, unique skills, counts ≥ 5 and a file under 500 KB.',
              'दो नमूना कॉलम, अलग कौशल, कम से कम 5 की गिनती और 500 KB से छोटी फ़ाइल दें।',
            )}
          </p>
        )}
      </section>
      <section className="card prose">
        {!cohort ? (
          <p>
            {tr(
              'Not available. Import anonymised counts to compare skill shares.',
              'उपलब्ध नहीं। समूह आयात करें।',
            )}
          </p>
        ) : (
          <>
            <h2>{tr('Curriculum priorities', 'पाठ्यक्रम प्राथमिकताएँ')}</h2>
            <p>
              {tr('Shared skills', 'साझा कौशल')} · {subset.length} / {skills.length} ·{' '}
              {counts.size - subset.length} {tr('outside the selection', 'चयन के बाहर')}
            </p>
            {total > 0 ? (
              <>
                <p>
                  {tr(
                    'Positive values mean demand has a larger share than the cohort. Shares use only overlapping skills, counted as skill mentions. Missing counts are excluded.',
                    'धनात्मक अंतर का अर्थ है माँग में अधिक हिस्सा। केवल साझा कौशल के उल्लेख गिने गए हैं। अनुपलब्ध गिनती बाहर है।',
                  )}
                </p>
                {subset.length < 2 ? (
                  <p>
                    {tr(
                      'Include at least two matching skills for a meaningful comparison.',
                      'तुलना के लिए कम से कम दो साझा कौशल दें।',
                    )}
                  </p>
                ) : (
                  <>
                    <button
                      className="button primary"
                      onClick={() =>
                        brief(
                          'Curriculum gap',
                          scope,
                          [
                            '#Demand share less programme share · percentage points',
                            ...comparison
                              .slice(0, 10)
                              .map((s) => s.name + '    ' + number(s.diff) + ' pp'),
                            '#Review modules with positive gaps',
                            ...comparison
                              .filter((s) => s.diff > 0)
                              .slice(0, 3)
                              .map((s) => 'Plan a supervised project in ' + s.name),
                          ],
                          quality + ' · ' + 'Local aggregate' + ' · overlapping skills only',
                        )
                      }
                    >
                      {tr('Curriculum report PDF', 'पाठ्यक्रम रिपोर्ट PDF')}
                    </button>
                    {comparison
                      .filter((s) => s.diff > 0)
                      .slice(0, 3)
                      .map((s) => (
                        <details key={s.name}>
                          <summary>
                            {tr('Suggested module', 'सुझाया विषय')} · {s.name}
                          </summary>
                          <Course name={s.name} />
                        </details>
                      ))}
                  </>
                )}
                <div className="cohort-list">
                  {comparison.map((s) => (
                    <div key={s.name}>
                      <strong>{s.name}</strong>
                      <span>
                        {t('Demand')} · {percent((100 * s.demand) / total)}
                      </span>
                      <span>
                        {tr('Cohort', 'समूह')} · {percent((100 * s.count) / reported)}
                      </span>
                      <b>
                        {s.diff > 0 ? '+' : ''}
                        {number(s.diff)} {tr('pp', 'प्रतिशत अंक')}
                      </b>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p>
                {tr(
                  'No matching skills with demand. Check the table labels and filters.',
                  'माँग वाले कौशल नहीं मिले। तालिका और फ़िल्टर जाँचें।',
                )}
              </p>
            )}
          </>
        )}
      </section>
    </>
  )
}
