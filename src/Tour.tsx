import { useState, useEffect } from 'react'
import { Modal } from './ui'
import { tr } from './language'
import { compactDemo } from './data/demo'
import { summaries, number, gap } from './data/market'
import { routeFor } from './data/career'
export function Tour({ close, finish }: { close: () => void; finish: () => void }) {
  const [market] = useState(() =>
    summaries(
      compactDemo().filter((r) => r.city === 'Pune' && r.occupation === 'Data Engineer'),
      'skill',
    ),
  )
  const [step, set] = useState(0)
  const [auto, play] = useState(true)
  const [known, select] = useState(['SQL', 'Python'])
  const plan = routeFor(
    market.map((s) => s.name),
    known,
  )
  const focus = market.find((s) => s.name === 'Cloud Computing')!
  const steps = [
    [
      tr('Choose a destination', 'लक्ष्य चुनें'),
      tr(
        'Priya is a fictional final-year student in Pune. She wants to become a data engineer.',
        'पुणे की काल्पनिक छात्रा प्रिया डेटा इंजीनियर बनना चाहती है।',
      ),
    ],
    [
      tr('Check existing skills', 'कौशल जाँचें'),
      tr(
        'These are the skills from her sample résumé. Toggle a skill to change the route.',
        'ये नमूना बायोडाटा के कौशल हैं। बदलने के लिए चुनें।',
      ),
    ],
    [
      tr('Find missing skills', 'अंतर देखें'),
      tr(
        'Compare the role with her skills. These are mentions, not qualifications.',
        'भूमिका और कौशल की तुलना करें। ये योग्यताएँ नहीं हैं।',
      ),
    ],
    [
      tr('Career GPS', 'करियर योजना'),
      tr('Take the first step, then build a small project.', 'पहला चरण चुनें और एक छोटा प्रोजेक्ट बनाएँ।'),
    ],
    [
      tr('Check demand in Pune', 'पुणे की माँग देखें'),
      tr('Latest month · skill requirements for this role', 'अंतिम महीने में भूमिका के लिए कौशल माँग'),
    ],
    [
      tr('Plan training seats', 'प्रशिक्षण सीटें'),
      tr(
        'What if a college trains 20% more people in Cloud? Assume one match per trainee and unchanged demand.',
        'क्लाउड में 20% अधिक प्रशिक्षण से क्या होगा? प्रति प्रशिक्षु एक मिलान और स्थिर माँग मानें।',
      ),
    ],
  ]
  useEffect(() => {
    if (!auto) return
    const id = setTimeout(() => (step === 5 ? play(false) : set(step + 1)), 10000)
    return () => clearTimeout(id)
  }, [auto, step])
  return (
    <Modal title={tr('Priya’s path · Demo data', 'प्रिया का रास्ता · डेमो')} close={close}>
      <progress aria-label="Tour" max={6} value={step + 1} />
      <div aria-live="polite">
        <h3>
          {step + 1}/6 · {steps[step][0]}
        </h3>
        <p>{steps[step][1]}</p>
        <div className="lesson">
          {step === 0
            ? 'Pune · Data Engineer'
            : step === 1
              ? ['SQL', 'Python', 'Cloud Computing'].map((k) => (
                  <button
                    className="button"
                    key={k}
                    aria-pressed={known.includes(k)}
                    onClick={() => {
                      play(false)
                      select(known.includes(k) ? known.filter((v) => v !== k) : known.concat(k))
                    }}
                  >
                    {known.includes(k) ? '✓ ' : ''}
                    {k}
                  </button>
                ))
              : step === 2
                ? market
                    .filter((s) => !known.includes(s.name))
                    .map((s) => s.name)
                    .join(' · ')
                : step === 3
                  ? plan.join(' → ')
                  : step === 4
                    ? market.map((s) => (
                        <p key={s.name}>
                          {s.name} · {number(s.demand)}
                        </p>
                      ))
                    : tr('Gap', 'अंतर') +
                      ' ' +
                      number(gap(focus)) +
                      ' → ' +
                      number(gap(focus) - Math.round(focus.supply * 0.2))}
        </div>
      </div>
      <div className="actions">
        <button className="text-btn" onClick={close}>
          {tr('Skip', 'छोड़ें')}
        </button>
        <button className="button" onClick={() => play(!auto)}>
          {auto ? tr('Pause', 'रोकें') : tr('Play', 'चलाएँ')}
        </button>
        <button
          className="button primary"
          onClick={() => {
            play(false)
            step === 5 ? finish() : set(step + 1)
          }}
        >
          {step === 5 ? tr('Try Career GPS', 'योजना बनाएँ') : tr('Next', 'आगे')}
        </button>
      </div>
    </Modal>
  )
}
