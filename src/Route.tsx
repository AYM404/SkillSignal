import { planPdf } from './brief'
import { byName } from './data/catalog'
import { Check, ArrowUpRight, Route as MapRoute } from 'lucide-react'
import { courses, routeFor, nco } from './data/career'
import { number } from './data/market'
import { tr } from './language'

export function Course({ name }: { name: string }) {
  const course = Object.hasOwn(courses, name) ? courses[name] : null
  return course ? (
    <>
      <p>{tr(course[2], course[3])}</p>
      <a className="text-btn" href={course[1]} rel="noreferrer" target="_blank">
        {course[0]} <ArrowUpRight size={14} />
      </a>
    </>
  ) : (
    <p>
      {tr(
        'Free practice · Find an open example of this skill in the target role. Recreate a small task and ask a mentor to review it. No verified course linked.',
        'निःशुल्क अभ्यास · भूमिका से संबंधित एक खुला उदाहरण ढूँढें। छोटा काम करके मार्गदर्शक से जाँच कराएँ। सत्यापित पाठ्यक्रम उपलब्ध नहीं है।',
      )}
    </p>
  )
}

export function Roadmap({
  skills,
  known,
  done,
  toggle,
  role,
}: {
  skills: { name: string; demand: number | null }[]
  known: string[]
  done: string[]
  toggle: (v: string) => void
  role: string
}) {
  const desired = skills.filter((s) => !known.includes(s.name)).map((s) => s.name)
  const plan = routeFor(role ? desired : desired.slice(0, 3), known)
  const next = plan.find((v) => !done.includes(v))
  const completed = plan.filter((v) => done.includes(v)).length
  if (!skills.length) return null
  const codes = [
    ...new Set(skills.map((s) => (Object.hasOwn(nco, s.name) ? nco[s.name] : '')).filter(Boolean)),
  ]
  return (
    <section className="card prose roadmap">
      <div className="card-head tools">
        <h2>
          <MapRoute size={18} /> {tr('Your learning route', 'आपकी सीखने की योजना')}
        </h2>
        <span className="badge">
          {plan.filter((v) => done.includes(v)).length} / {plan.length} {tr('completed', 'पूरे')}
        </span>
      </div>
      <p>
        {role || tr('Top three missing skills by demand', 'माँग के आधार पर शीर्ष तीन कौशल')} ·{' '}
        {tr(
          'Foundations come first. Linked materials are free. Certificates and optional services may cost extra.',
          'पहले बुनियादी कौशल सीखें। अध्ययन सामग्री निःशुल्क है। प्रमाणपत्र और अतिरिक्त सेवाओं का शुल्क हो सकता है।',
        )}
      </p>
      <div className="lesson" tabIndex={-1} id="next-action" aria-live="polite">
        {next ? (
          <>
            <b>
              {tr('Next action', 'अगला कदम')} · {next}
            </b>
            <Course name={next} />
          </>
        ) : (
          tr('All planned steps complete', 'योजना पूरी हुई')
        )}
        {plan.length > 0 && (
          <>
            <progress aria-label="Learning progress" max={plan.length} value={completed} />
            {Math.round((100 * completed) / plan.length)}% · {plan.length - completed}{' '}
            {tr('steps remaining', 'चरण बाकी')}
          </>
        )}
      </div>
      {plan.some((k) => byName.has(k)) && (
        <>
          <button className="button" onClick={() => planPdf(plan)}>
            {tr('90-day plan PDF', '90 दिन की योजना PDF')}
          </button>
          <p>
            {tr(
              'Includes up to 13 public curriculum topics. No résumé, target role or progress history.',
              'केवल 13 तक सार्वजनिक विषय। बायोडाटा और प्रगति शामिल नहीं हैं।',
            )}
          </p>
        </>
      )}
      {plan.map((name, i) => {
        const skill = skills.find((s) => s.name === name)
        return (
          <div className="milestone" key={name}>
            <button
              className="step-check"
              aria-pressed={done.includes(name)}
              aria-label={tr('Complete ', 'पूरा करें ') + name}
              onClick={() => toggle(name)}
            >
              {done.includes(name) ? <Check size={16} /> : i + 1}
            </button>
            <div>
              <b>{name}</b>
              <small>
                {skill
                  ? skill.demand === null
                    ? tr('Not available', 'उपलब्ध नहीं')
                    : number(skill.demand) + ' ' + tr('demand', 'माँग')
                  : tr('Prerequisite', 'पूर्वापेक्षा')}
              </small>
              <p>
                {i === 0
                  ? tr('Foundation · Allow 1–2 hours for practice', 'बुनियाद · अभ्यास के लिए 1–2 घंटे')
                  : tr('Applied · Allow 2–4 hours for practice', 'अभ्यास · 2–4 घंटे')}
              </p>
              <Course name={name} />
            </div>
          </div>
        )
      })}
      {!plan.length && (
        <p>
          {tr(
            'All listed market skills are selected. Check the full job requirements separately.',
            'बाज़ार के सभी सूचीबद्ध कौशल चुने गए हैं। नौकरी की सभी शर्तें अलग से जाँचें।',
          )}
        </p>
      )}
      {codes.length > 0 && (
        <details>
          <summary>{tr('Related Indian occupations', 'संबंधित भारतीय व्यवसाय')} · NCO 2015</summary>
          {codes.map((code) => (
            <p key={code}>{code}</p>
          ))}
          <a
            target="_blank"
            rel="noreferrer"
            className="text-btn"
            href="https://dge.gov.in/dge/sites/default/files/2023-07/National_Classification_of_Occupations_Vol_I-2015.pdf"
          >
            NCO 2015 ↗
          </a>
        </details>
      )}
    </section>
  )
}
