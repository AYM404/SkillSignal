import { useState } from 'react'
import { Modal } from './ui'
import { tr } from './language'
export function Tour({ close, finish }: { close: () => void; finish: () => void }) {
  const [step, next] = useState(0)
  const steps = [
    tr(
      'Check the source beside each figure. PMKVY measures training. Jobspiq counts technology postings across India.',
      'PMKVY प्रशिक्षण गिनता है। Jobspiq पूरे भारत के तकनीकी विज्ञापन गिनता है।',
    ),
    tr(
      'Use Regions for state or sector training. Missing observations appear as Not available.',
      'राज्य या क्षेत्र का प्रशिक्षण देखें। अनुपलब्ध आँकड़े अलग दिखते हैं।',
    ),
    tr(
      'Enter your skills privately. Remove personal details before scanning a résumé.',
      'निजी विवरण हटाकर कौशल दर्ज करें।',
    ),
    tr(
      'Review your matches. Select a target occupation or compare a job description.',
      'मिलान देखें। लक्ष्य भूमिका चुनें या नौकरी से तुलना करें।',
    ),
    tr('Open your learning plan and choose a practice task.', 'योजना खोलें और अभ्यास चुनें।'),
    tr(
      'Export your plan or save encrypted progress before leaving My Skills.',
      'बाहर जाने से पहले योजना या एन्क्रिप्टेड प्रगति सहेजें।',
    ),
  ]
  return (
    <Modal title={tr('Getting started', 'परिचय')} close={close}>
      <p aria-live="polite">
        {step + 1} / {steps.length} · {steps[step]}
      </p>
      <div className="modal-actions">
        <button onClick={close}>{tr('Skip', 'छोड़ें')}</button>
        {step > 0 && <button onClick={() => next(step - 1)}>{tr('Back', 'पीछे')}</button>}
        <button className="button primary" onClick={() => (step === 5 ? finish() : next(step + 1))}>
          {step === 5 ? tr('Try Career GPS', 'करियर GPS') : tr('Next', 'आगे')}
        </button>
      </div>
    </Modal>
  )
}
