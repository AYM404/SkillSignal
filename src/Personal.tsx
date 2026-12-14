import { studySkills, type Posting } from './data/publicMarket'
import { byName } from './data/catalog'
import { Context } from './Insights'
import { useSetting } from './settings'
import { Progress } from './Progress'
import { Roadmap } from './Route'
import { analyseText, adjacency } from './data/career'
import { Route as PathIcon } from 'lucide-react'
import { useRef, useState, useEffect, useMemo } from 'react'
import { Check, FileText, ShieldCheck, Trash2 } from 'lucide-react'
import { nearest } from './data/matching'
import { number, gap, summaries, type RecordRow, type Summary } from './data/market'

import { Select, SkillIcon } from './ui'
import { tr } from './language'

export function Personal({
  rows,
  names,
  roles,
  initialRole,
  publicSkills,
}: {
  rows: RecordRow[]
  names: string[]
  roles: string[]
  publicSkills?: Posting[]
  initialRole: string
}) {
  const [family, pickFamily] = useState('')
  const [needle, searchNames] = useState('')
  const [role, setRole] = useState(initialRole)
  const importedSkills = useMemo(
    () => summaries(role ? rows.filter((r) => r.occupation === role) : rows, 'skill'),
    [rows, role],
  )
  const [done, setDone] = useState<string[]>([])
  const [unknown, setUnknown] = useState<number | null>(null)
  const [mentions, setMentions] = useState<string[]>([])
  const [resetKey, reset] = useState(0)
  const controller = useRef<AbortController | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const version = useRef(0)
  const [mine, setMine] = useState<string[]>([])
  const [terms, setTerms] = useState<string[]>([])
  const [job, setJob] = useState<string[] | null>(null)
  const [meaning, enable] = useState(false)
  const [ideas, suggest] = useState<{
    skills: { name: string; score: number }[]
    occupations: { name: string; score: number }[]
  } | null>(null)
  const [recognised, record] = useState<string[]>([])
  const [failed, fail] = useState(false)
  const [kind, setKind] = useState('resume')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [review, setReview] = useState(false)
  function clear() {
    controller.current?.abort()
    pickFamily('')
    searchNames('')
    setRole('')
    reset((k) => k + 1)
    suggest(null)
    fail(false)
    enable(false)
    setDone([])
    setMentions([])
    setUnknown(null)
    version.current++
    if (input.current) input.current.value = ''
    setMine([])
    setJob(null)
    setTerms([])
    record([])
    setStatus('')
    setBusy(false)
    setReview(false)
    setKind('resume')
  }
  useEffect(() => {
    window.addEventListener('pagehide', clear)
    return () => {
      window.removeEventListener('pagehide', clear)
      controller.current?.abort()
      version.current++
    }
  }, [])
  async function scan(file?: File) {
    const id = ++version.current
    const task = new AbortController()
    controller.current = task
    if (kind === 'resume') {
      setMine([])
      setTerms([])
      setReview(false)
    } else setJob(null)
    setBusy(true)
    suggest(null)
    fail(false)
    setStatus('')
    try {
      const text = file
        ? await (
            await import('./data/documents')
          ).readDocument(file, task.signal, (s) => {
            if (id === version.current) setStatus(s)
          })
        : input.current!.value
      if (id !== version.current) return
      if (!text.trim() || text.length > 80000) {
        setStatus(
          tr(
            'No readable text or more than 80,000 characters. Try a shorter, clearer document.',
            'पाठ स्पष्ट नहीं है या 80,000 अक्षरों से अधिक है।',
          ),
        )
        return
      }
      const result = analyseText(text, names)
      if (meaning) {
        try {
          const model = await import('./data/meaning')
          if (id !== version.current) return
          suggest(model.semantic(text, names))
        } catch {
          if (id !== version.current) return
          fail(true)
        }
      }
      if (kind === 'job') {
        setUnknown(result.unknown)
        setMentions(result.mentions)
        setJob(result.detected)
        setReview(true)
      } else {
        record(result.detected)
        setMine(result.detected)
        setTerms(result.terms)
        setReview(true)
      }
      input.current!.value = ''
      setStatus(
        tr(
          (kind === 'job' ? 'Job description' : 'Skills') +
            ' · ' +
            result.detected.length +
            ' market skills found. Review the matches below.',
          result.detected.length + ' कौशल मिले। नीचे जाँचें।',
        ),
      )
    } catch {
      if (id === version.current)
        setStatus(
          tr(
            'Cannot read this file. Try a clearer PNG or JPEG, an unlocked PDF (up to 15 pages), DOC/DOCX or TXT up to 5 MB, or paste text.',
            'फ़ाइल नहीं पढ़ी जा सकी। 5 MB तक की स्पष्ट PNG, JPEG, अनलॉक PDF (15 पृष्ठ तक), DOC/DOCX या TXT चुनें या पाठ चिपकाएँ।',
          ),
        )
    } finally {
      if (id === version.current) setBusy(false)
    }
  }
  const skills = publicSkills ? studySkills(publicSkills, role, job) : importedSkills
  const target = skills.filter((s) => !job || job.includes(s.name))
  const matches = target.filter((s) => mine.includes(s.name) || done.includes(s.name))
  const outside = job?.filter((name) => !skills.some((s) => s.name === name)) ?? []
  const missing = target.filter((s) => !mine.includes(s.name) && !done.includes(s.name))
  const related = nearest(terms)
  const toggle = (name: string) => {
    setReview(true)
    setMine(mine.includes(name) ? mine.filter((v) => v !== name) : [...mine, name])
  }
  return (
    <>
      <section className="gps card">
        <span>
          <PathIcon size={22} />
        </span>
        <div>
          <h2>Career GPS</h2>
          <p>
            {tr(
              'Add your skills, review the gap, then open your learning plan. A target role is optional.',
              'कौशल जोड़ें, अंतर देखें और सीखने की योजना खोलें। भूमिका चुनना वैकल्पिक है।',
            )}
          </p>
        </div>
        <Select
          label="Target occupation"
          value={role}
          options={[
            ['', tr('Explore all roles', 'सभी भूमिकाएँ')],
            ...roles.map<[string, string]>((v) => [v, v]),
          ]}
          onChange={setRole}
        />
        {role && (
          <button
            className="button primary"
            onClick={() => {
              setReview(true)
              requestAnimationFrame(() => document.getElementById('next-action')?.focus())
            }}
          >
            {tr('Start my path', 'योजना शुरू करें')}
          </button>
        )}
      </section>
      <div className="personal-grid">
        <section className="card prose">
          <div className="card-head">
            <h2>{tr('Your skills', 'आपके कौशल')}</h2>
            <button className="text-btn" onClick={clear}>
              <Trash2 size={15} />
              {tr('Clear all', 'सब हटाएँ')}
            </button>
          </div>
          <p className="private">
            <ShieldCheck size={16} />
            {tr(
              'Private to this tab · Cleared when you leave this view',
              'इस टैब तक सीमित · पेज छोड़ते ही डेटा हटेगा',
            )}
          </p>
          <p>
            {tr(
              'Remove names, contact details and IDs first. The app reads text locally and keeps only matched labels.',
              'पहले नाम, संपर्क और पहचान विवरण हटाएँ। केवल मिले हुए कौशल इस टैब में रहेंगे।',
            )}
          </p>
          <div className="segmented">
            {['resume', 'job'].map((k) => (
              <button
                disabled={busy}
                key={k}
                aria-pressed={k === kind}
                onClick={() => {
                  setKind(k)
                  input.current!.value = ''
                  setStatus('')
                }}
              >
                {k === 'resume'
                  ? tr('Skills or résumé', 'कौशल या बायोडाटा')
                  : tr('Job description', 'नौकरी का विवरण')}
              </button>
            ))}
          </div>
          <label className="opt">
            <input
              type="checkbox"
              disabled={busy}
              checked={meaning}
              onChange={(e) => {
                enable(e.target.checked)
                suggest(null)
              }}
            />
            {tr('Suggest related skills locally · English', 'स्थानीय कौशल सुझाव · अंग्रेज़ी')}
          </label>
          <textarea
            ref={input}
            maxLength={80000}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            data-gramm="false"
            aria-label={tr('Private text', 'निजी पाठ')}
            placeholder={
              kind === 'resume'
                ? tr(
                    'Paste skills or redacted résumé text, e.g. SQL, Python, AWS…',
                    'अपने कौशल या बायोडाटा का पाठ डालें…',
                  )
                : tr('Paste job requirements to compare with your skills…', 'नौकरी की आवश्यकताएँ डालें…')
            }
          />
          <div className="actions">
            <label className="button file-choice">
              <FileText size={15} />
              PDF · DOC/DOCX · TXT · JPG · PNG
              <input
                aria-label={tr('Open local document', 'स्थानीय दस्तावेज़ खोलें')}
                type="file"
                disabled={busy}
                accept=".pdf,.txt,.doc,.docx,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (f) void scan(f)
                }}
              />
            </label>
            <button disabled={busy} className="button primary" onClick={() => scan()}>
              {busy
                ? '…'
                : kind === 'job'
                  ? tr('Compare job', 'तुलना करें')
                  : tr('Find skills', 'कौशल खोजें')}
            </button>
          </div>
          {busy && <progress aria-label="OCR" />}
          <p role="status">{status}</p>
          {review && (
            <button
              className="text-btn"
              onClick={() => document.getElementById('match-results')?.focus()}
            >
              {tr('See my results ↓', 'परिणाम देखें ↓')}
            </button>
          )}
          <small>
            {tr(
              'Scanned pages use local English OCR. Check the results.',
              'स्कैन पर स्थानीय अंग्रेज़ी OCR चलता है। परिणाम जाँचें।',
            )}
          </small>
          <Progress
            key={resetKey}
            current={{ skills: mine, done, role }}
            restore={(v) => {
              clear()
              setStatus(tr('Progress restored.', 'प्रगति बहाल हुई।'))
              setMine(v.skills)
              setDone(v.done)
              setRole(roles.includes(v.role) ? v.role : '')
              setReview(true)
            }}
          />
          {job && (
            <p>
              {tr('Recognised job skills', 'पहचाने गए कौशल')} · {job.join(', ') || tr('None', 'कोई नहीं')}{' '}
              <button
                className="text-btn"
                onClick={() => {
                  setJob(null)
                  suggest(null)
                }}
              >
                {tr('Remove job', 'नौकरी हटाएँ')}
              </button>
            </p>
          )}
        </section>
        <section className="card prose">
          <h2>{tr('Review your matches', 'कौशल की जाँच करें')}</h2>
          <p>
            {tr(
              'Select or remove skills manually. A mention does not confirm proficiency.',
              'कौशल चुनें या हटाएँ। उल्लेख से दक्षता प्रमाणित नहीं होती।',
            )}
          </p>
          <div className="row4">
            <input
              autoComplete="off"
              className="question"
              aria-label="Find a skill"
              placeholder={tr('Find a skill', 'कौशल खोजें')}
              value={needle}
              onChange={(e) => searchNames(e.target.value)}
            />
            <Select
              label="Skill family"
              value={family}
              onChange={pickFamily}
              options={[
                ['', tr('All families', 'सभी समूह')],
                ...[...new Set(names.map((n) => byName.get(n)?.family ?? 'Other'))]
                  .sort()
                  .map<[string, string]>((f) => [f, f]),
              ]}
            />
          </div>
          <div className="picks">
            {[...new Set([...mine, ...names])]
              .filter(
                (n) =>
                  (!family || family === (byName.get(n)?.family ?? 'Other')) &&
                  [n, ...(byName.get(n)?.aliases ?? [])].some((v) =>
                    v.toLowerCase().includes(needle.toLowerCase()),
                  ),
              )
              .map((name) => (
                <button
                  key={name}
                  className="button"
                  aria-pressed={mine.includes(name)}
                  onClick={() => toggle(name)}
                >
                  {mine.includes(name) && <Check size={14} />}
                  {name}
                </button>
              ))}
          </div>
          {review && (
            <details open={!!ideas}>
              <summary>{tr('Why these matches?', 'ये मिलान क्यों?')}</summary>
              <p>
                {tr(
                  'Selected labels come from direct terms, aliases or your review. O*NET ranks term overlap using TF-IDF. A mention is not proof.',
                  'नाम, पर्याय और आपके चयन का उपयोग हुआ है। उल्लेख प्रमाण नहीं है।',
                )}
              </p>
              {mine.length > 0 && (
                <p>
                  {tr('Dictionary or alias · direct text evidence', 'शब्दकोश या पर्याय')} ·{' '}
                  {mine.filter((k) => recognised.includes(k)).join(', ') || '—'}
                  <br />
                  {tr('Manual or restored', 'चयनित या बहाल')} ·{' '}
                  {mine.filter((k) => !recognised.includes(k)).join(', ') || '—'}
                </p>
              )}
              {failed && (
                <p>
                  {tr('Using dictionary only. The local model is unavailable.', 'केवल शब्दकोश उपलब्ध है।')}
                </p>
              )}
              {ideas && (
                <>
                  <p>
                    {tr(
                      'Last scan · Potion cosine similarity. Review before adding. Scores are not probabilities.',
                      'अंतिम स्कैन · Potion समानता। स्कोर संभावना नहीं हैं।',
                    )}
                  </p>
                  {[...ideas.skills, ...ideas.occupations].map((a) => (
                    <p key={a.name}>
                      {a.name} · {a.score.toFixed(2)}
                    </p>
                  ))}
                  {!ideas.skills.length &&
                    !ideas.occupations.length &&
                    tr('No close suggestions', 'कोई सुझाव नहीं')}
                </>
              )}
            </details>
          )}
          {terms.length > 0 && <p>O*NET terms · {terms.join(', ')}</p>}
        </section>
      </div>
      {review && (
        <section className="card prose" id="match-results" tabIndex={-1}>
          <h2>
            {job
              ? tr('Recognised skills in this market', 'इस बाज़ार में पहचाने हुए कौशल')
              : tr('Your market match', 'बाज़ार से मेल')}{' '}
            ·{' '}
            {target.length
              ? job
                ? tr(
                    matches.length + ' matched · ' + missing.length + ' to explore',
                    matches.length + ' मेल · ' + missing.length + ' शेष',
                  )
                : matches.length + ' / ' + target.length
              : tr('No comparable data', 'तुलना उपलब्ध नहीं')}
          </h2>
          <p>
            {matches.length
              ? matches.map((s) => s.name).join(', ')
              : tr('No shared skills yet.', 'अभी कोई मेल नहीं मिला।')}{' '}
            {job &&
              tr(
                'This count covers recognised local skills only. It cannot establish full job coverage.',
                'यह केवल पहचाने गए स्थानीय कौशल की गिनती है। यह पूरी नौकरी की पात्रता नहीं है।',
              )}
          </p>
          {job && (
            <div className="notice">
              {tr('Check the original requirements', 'मूल आवश्यकताएँ जाँचें')} ·{' '}
              {unknown === null
                ? tr('Unassessed text', 'अजाँचा पाठ')
                : unknown +
                  ' ' +
                  tr('text segments without any recognised skill', 'खंडों में कौशल नहीं मिला')}
              .{' '}
              {tr(
                'Other requirements may be missed even in matched lines.',
                'पहचानी पंक्तियों में भी कुछ आवश्यकताएँ छूट सकती हैं।',
              )}
              {outside.length > 0 && (
                <p>
                  {tr('Outside market filters', 'बाज़ार फ़िल्टर से बाहर')} · {outside.join(', ')}
                </p>
              )}
              {mentions.length > 0 && (
                <p>
                  {tr('Other technology mentions to review separately', 'अलग से जाँचने के लिए तकनीकें')} ·{' '}
                  {mentions.join(', ')}
                </p>
              )}
            </div>
          )}
          {!target.length && (
            <p>
              {tr('Try a different market or remove the job filter.', 'दूसरा बाज़ार चुनें या नौकरी हटाएँ।')}
            </p>
          )}
          {missing.length > 0 && <h3>{tr('Skills to explore', 'माँग के आधार पर कौशल')}</h3>}
          {missing.slice(0, 5).map((s) => (
            <div className="skill-row" key={s.name}>
              <SkillIcon name={s.name} />
              <strong>{s.name}</strong>
              <span>
                {s.demand === null
                  ? tr('Not available', 'उपलब्ध नहीं')
                  : number(s.demand) +
                    ' ' +
                    (publicSkills ? tr('postings', 'विज्ञापन') : tr('demand', 'माँग'))}
              </span>
            </div>
          ))}
          {missing.length > 0 && (
            <button
              className="button primary"
              onClick={() => document.getElementById('next-action')?.focus()}
            >
              {tr('View my learning plan', 'मेरी सीखने की योजना देखें')}
            </button>
          )}
          {related.length > 0 && (
            <>
              <h3>{tr('Related O*NET occupations', 'संबंधित O*NET पेशे')}</h3>
              <p>
                {tr(
                  'Text similarity from the last résumé scan. Manual changes only affect your market match.',
                  'पिछले बायोडाटा से पाठ का मिलान। हाथ से किए बदलाव केवल बाज़ार तुलना पर लागू होते हैं।',
                )}
              </p>
              {related.map((r) => (
                <p key={r.code}>
                  <b>{r.title}</b> · TF-IDF {r.score.toFixed(2)} · {r.code} · {r.matched.join(', ')}
                </p>
              ))}
            </>
          )}
          {terms.some((t) => ['Oracle Java', 'Python', 'JavaScript', 'C++'].includes(t)) && (
            <p>
              {tr('Programming pathway · Software developer', 'प्रोग्रामिंग · सॉफ़्टवेयर डेवलपर')} · ESCO 2512.4
              · India NCO 2512.0204.{' '}
              <a
                className="text-btn"
                href="https://www.nqr.gov.in/sites/default/files/SSCQ0508%20Junior%20Software%20Developer%20%20.pdf"
                target="_blank"
                rel="noreferrer"
              >
                Junior developer curriculum · SSC/Q0508 · NSQF 3 ↗
              </a>{' '}
              {tr('Qualifications require separate assessment.', 'योग्यता का अलग मूल्यांकन आवश्यक है।')}
            </p>
          )}
        </section>
      )}
      {review && (
        <Roadmap
          skills={target}
          known={mine}
          done={done}
          role={role || (job ? tr('Job description', 'नौकरी का विवरण') : '')}
          toggle={(name) =>
            setDone(done.includes(name) ? done.filter((n) => n !== name) : [...done, name])
          }
        />
      )}
    </>
  )
}

export function Planner({ skills, capacity }: { skills: Summary[]; capacity: Map<string, number> }) {
  const [name, choose] = useSetting<string>(
    'scenario',
    '',
    skills.map((s) => s.name),
  )
  const [change, setChange] = useSetting<string>(
    'increase',
    '10',
    Array.from({ length: 101 }, (_, i) => String(i)),
  )
  const rate = Number(change)
  const skill =
    skills.find((s) => s.name === name) ?? skills.find((s) => s.name === 'Cloud Computing') ?? skills[0]
  const seats = capacity.get(skill.name)
  const [unit, setUnit] = useSetting<string>('basis', 'supply', ['supply', 'seats'])
  const bySeat = unit === 'seats' && seats !== undefined
  const added = Math.round(((bySeat ? seats : skill.supply) * rate) / 100)
  const adjacent = adjacency(skill, skills)
  return (
    <section className="card prose">
      <div className="card-head tools">
        <h2>{tr('Training scenario', 'प्रशिक्षण परिदृश्य')}</h2>
        <Select
          value={skill.name}
          label="Scenario skill"
          options={skills.map((s) => [s.name, s.name])}
          onChange={choose}
        />
      </div>
      <p>
        {tr(
          'Assume each extra trainee becomes available while demand stays fixed. Capacity does not cap this scenario.',
          'माँग स्थिर मानकर हर अतिरिक्त प्रशिक्षु को उपलब्ध माना गया है। सीटों से परिणाम सीमित नहीं है।',
        )}
      </p>
      <div className="comparison-bars">
        {[
          [tr('Demand', 'माँग'), skill.demand],
          [tr('Training seats', 'प्रशिक्षण सीटें'), seats],
          [tr('Available supply', 'आपूर्ति'), skill.supply],
        ].map(([label, v], i) => (
          <div className="score" key={label}>
            <span>{label}</span>
            <div className="track">
              <div
                className={i === 0 ? 'demand' : 'supply'}
                style={{
                  width:
                    (100 * Number(v ?? 0)) / Math.max(1, skill.demand, skill.supply, seats ?? 0) + '%',
                }}
              />
            </div>
            <b>{v === undefined ? tr('Not available', 'उपलब्ध नहीं') : number(Number(v))}</b>
          </div>
        ))}
      </div>
      <div className="row4">
        <Select
          label="Scenario basis"
          value={bySeat ? 'seats' : 'supply'}
          onChange={setUnit}
          options={
            seats === undefined
              ? [['supply', tr('Supply', 'आपूर्ति')]]
              : [
                  ['supply', tr('Supply', 'आपूर्ति')],
                  ['seats', tr('Training seats', 'प्रशिक्षण सीटें')],
                ]
          }
        />
        {['10', '20'].map((v) => (
          <button key={v} className="button" onClick={() => setChange(v)}>
            +{v}%
          </button>
        ))}
      </div>
      <label className="slider">
        {bySeat ? tr('Additional seats', 'अतिरिक्त सीटें') : tr('Additional supply', 'अतिरिक्त आपूर्ति')} ·{' '}
        {rate}%{' '}
        <input type="range" min={0} max={100} value={rate} onChange={(e) => setChange(e.target.value)} />
      </label>
      <div className="forecast-summary">
        <div>
          {tr('Gap today', 'वर्तमान अंतर')}
          <strong>{number(gap(skill))}</strong>
        </div>
        <div>
          {tr('Extra matches', 'अतिरिक्त मिलान')}
          <strong>{number(added)}</strong>
        </div>
        <div>
          {tr('Simulated gap', 'अनुमानित अंतर')}
          <strong>{number(gap(skill) - added)}</strong>
        </div>
      </div>
      <p>
        {tr('Demand', 'माँग')} {number(skill.demand)} · {tr('Training capacity', 'प्रशिक्षण क्षमता')}{' '}
        {seats === undefined
          ? tr('Not available', 'उपलब्ध नहीं')
          : number(seats) +
            tr(' seats · ', ' सीटें · ') +
            number(bySeat ? added : Math.max(0, added - seats)) +
            tr(' extra seats needed for this scenario', ' अतिरिक्त सीटें चाहिए')}
      </p>
      <Context skill={skill} />
      {adjacent.length > 0 && (
        <>
          <h3>{tr('Skill transitions', 'कौशल के रास्ते')}</h3>
          <p>
            {tr(
              'Score = shared roles divided by all distinct roles for the two skills. This measures overlap, not observed career moves.',
              'स्कोर = साझा भूमिकाएँ ÷ दोनों कौशलों की कुल अलग भूमिकाएँ। यह समानता है, वास्तविक करियर बदलाव नहीं।',
            )}
          </p>
          <div className="branches" role="group" aria-label="Shared role map">
            <b>{skill.name}</b>
            <div>
              {adjacent.map((s) => (
                <button key={s.name} className="branch" onClick={() => choose(s.name)}>
                  <strong>{s.name}</strong>
                  <span>{Math.round(s.score)}%</span>
                  <small>{s.shared.join(', ')}</small>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  )
}
