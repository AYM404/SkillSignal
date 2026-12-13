import { extract } from './matching.ts'
import type { Summary } from './market.ts'

export const foundations: Record<string, string[]> = {
  'Data Engineering': ['SQL', 'Python'],
  'Data Analytics': ['SQL'],
  'Machine Learning': ['Python', 'Data Analytics'],
  'Generative AI': ['Machine Learning'],
  DevOps: ['Cloud Computing'],
  'Health Informatics': ['Data Analytics'],
  'Risk Analysis': ['Data Analytics'],
  'Financial Modelling': ['Data Analytics'],
  'Energy Auditing': ['Data Analytics'],
  'Industrial Automation': ['Quality Control'],
  'Supply Chain Planning': ['Inventory Management'],
}
export function routeFor(target: string[], known: string[]) {
  const visited = new Set(known),
    plan: string[] = []
  function visit(skill: string) {
    if (visited.has(skill)) return
    visited.add(skill)
    if (Object.hasOwn(foundations, skill)) foundations[skill].forEach(visit)
    plan.push(skill)
  }
  target.forEach(visit)
  return plan
}
export function adjacency(skill: Summary, all: Summary[]) {
  return all
    .filter((s) => s.name !== skill.name)
    .map((s) => {
      const shared = s.roles.filter((r) => skill.roles.includes(r))
      return {
        name: s.name,
        shared,
        score: (100 * shared.length) / new Set([...skill.roles, ...s.roles]).size,
      }
    })
    .filter((s) => s.shared.length)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
}
// A requirement may contain multiple mentions or none. Never infer a total job coverage percentage.
export function analyseText(text: string, names: string[]) {
  const result = extract(text, names)
  const mentions = result.terms.filter(
    (term) =>
      !result.detected.some(
        (s) =>
          term.toLowerCase() === s.toLowerCase() ||
          (s === 'SQL' && term === 'Structured query language SQL'),
      ),
  )
  const parts = text
    .split(/[,;•\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  const unknown =
    parts.length <= 150 && names.length <= 500
      ? parts.filter((p) => {
          const a = extract(p, names)
          return !a.detected.length && !a.terms.length
        }).length
      : null
  return { ...result, mentions, unknown }
}
export const courses: Record<string, [string, string, string, string]> = {
  'Risk Analysis': [
    'OpenLearn · Understanding and managing risk',
    'https://www.open.edu/openlearn/money-business/understanding-and-managing-risk/content-section-0',
    'Build a risk register for a student project.',
    'छात्र परियोजना के लिए जोखिमों की सूची बनाएँ।',
  ],
  'Financial Modelling': [
    'MIT OpenCourseWare · Finance Theory I',
    'https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/resources/present-value-relations/',
    'Model the present value of a fictional project in a spreadsheet.',
    'स्प्रेडशीट में काल्पनिक परियोजना का वर्तमान मूल्य निकालें।',
  ],
  'Industrial Automation': [
    'NPTEL · Industrial Automation and Control',
    'https://nptel.ac.in/courses/108105063',
    'Explain a feedback loop using a simulated process.',
    'सिमुलेशन के ज़रिये फ़ीडबैक चक्र समझाएँ।',
  ],
  'Quality Control': [
    'NIST · Process monitoring handbook',
    'https://www.itl.nist.gov/div898/handbook/toolaids/pff/pmc.pdf',
    'Plot a control chart for simulated production counts.',
    'काल्पनिक उत्पादन के आँकड़ों का नियंत्रण चार्ट बनाएँ।',
  ],
  'Supply Chain Planning': [
    'MIT OpenCourseWare · D-Lab Supply Chains',
    'https://ocw.mit.edu/courses/15-772j-d-lab-supply-chains-fall-2014/pages/lecture-notes/',
    'Map a supply chain and flag its bottlenecks.',
    'आपूर्ति शृंखला का नक्शा बनाएँ और बाधाएँ खोजें।',
  ],
  'Inventory Management': [
    'MIT OpenCourseWare · Operations Management',
    'https://ocw.mit.edu/courses/15-760a-operations-management-spring-2002/pages/lecture-notes/',
    'Estimate reorder points for a mock shop.',
    'काल्पनिक दुकान में फिर से ऑर्डर करने का स्तर तय करें।',
  ],
  'Solar Installation': [
    'US DOE · Solar photovoltaic system design basics',
    'https://www.energy.gov/cmei/systems/solar-photovoltaic-system-design-basics',
    'Label a system diagram. Practical work requires qualified supervision.',
    'प्रणाली का नामांकित आरेख बनाएँ। व्यावहारिक काम केवल योग्य निरीक्षण में करें।',
  ],
  'Energy Auditing': [
    'US DOE · Home energy assessments',
    'https://www.energy.gov/sites/prod/files/guide_to_home_energy_assessments.pdf',
    'Compare sample monthly usage and outline an assessment.',
    'मासिक खपत के उदाहरणों की तुलना करके आकलन की रूपरेखा बनाएँ।',
  ],
  'Health Informatics': [
    'HL7 · FHIR overview',
    'https://fhir.hl7.org/fhir/overview.html',
    'Diagram a fictional exchange using public examples only.',
    'केवल सार्वजनिक उदाहरणों से काल्पनिक डेटा विनिमय का आरेख बनाएँ।',
  ],
  'Medical Coding': [
    'CDC · ICD-10-CM reference',
    'https://www.cdc.gov/nchs/icd/icd-10-cm/',
    'Explore the US code hierarchy. Check the system used in your country.',
    'अमेरिकी कोड संरचना का अध्ययन करें और अपने देश की प्रणाली जाँचें।',
  ],
  'Technical Support': [
    'Microsoft Learn · Windows troubleshooting',
    'https://learn.microsoft.com/en-us/troubleshoot/windows-client/',
    'Draft a help article for a sample display issue.',
    'डिस्प्ले समस्या के उदाहरण पर सहायता लेख लिखें।',
  ],
  Python: [
    'NPTEL · The Joy of Computing using Python',
    'https://www.nptel.ac.in/courses/106106182',
    'Read a CSV and test a summary function.',
    'CSV पढ़कर सारांश फ़ंक्शन की जाँच करें।',
  ],
  SQL: [
    'freeCodeCamp · Relational Database',
    'https://www.freecodecamp.org/learn/relational-database/',
    'Join two tables and verify totals.',
    'दो तालिकाएँ जोड़कर योग जाँचें।',
  ],
  'Data Analytics': [
    'Kaggle · Pandas',
    'https://www.kaggle.com/learn/pandas',
    'Clean public data and explain three findings.',
    'सार्वजनिक डेटा साफ़ करें और तीन निष्कर्ष समझाएँ।',
  ],
  'Data Engineering': [
    'DataTalksClub · Data Engineering Zoomcamp',
    'https://github.com/DataTalksClub/data-engineering-zoomcamp',
    'Build a local import pipeline with duplicate checks.',
    'डुप्लिकेट जाँच वाली स्थानीय डेटा प्रक्रिया बनाएँ।',
  ],
  'Machine Learning': [
    'Google · Machine Learning Crash Course',
    'https://developers.google.com/machine-learning/crash-course',
    'Compare a model with a baseline on unseen rows.',
    'नए डेटा पर मॉडल और आधार का अंतर जाँचें।',
  ],
  'Generative AI': [
    'Microsoft · Generative AI for Beginners',
    'https://github.com/microsoft/generative-ai-for-beginners',
    'Review grounding and grade sample answers against public sources.',
    'सार्वजनिक स्रोतों से उत्तरों की जाँच करें।',
  ],
  'Cloud Computing': [
    'NPTEL · Cloud Computing',
    'https://www.nptel.ac.in/courses/106105167',
    'Sketch a resilient deployment and explain failure handling.',
    'परिनियोजन का आरेख बनाएँ और विफलता का समाधान समझाएँ।',
  ],
  JavaScript: [
    'MDN · JavaScript',
    'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting',
    'Build an accessible search form with validation.',
    'सुगम खोज फ़ॉर्म बनाएँ और इनपुट जाँचें।',
  ],
  DevOps: [
    'GitHub Skills · Introduction to GitHub',
    'https://github.com/skills/introduction-to-github',
    'Put a sample app under version control and run its tests.',
    'एक नमूना ऐप का संस्करण और परीक्षण सँभालें।',
  ],
  Cybersecurity: [
    'Cisco · Introduction to Cybersecurity',
    'https://www.netacad.com/courses/introduction-to-cybersecurity',
    'Create an account safety checklist.',
    'खाता सुरक्षा की सूची बनाएँ।',
  ],
  'UX Design': [
    'W3C · Digital Accessibility Foundations',
    'https://www.w3.org/WAI/courses/foundations-course/',
    'Review a page using keyboard navigation.',
    'कीबोर्ड से एक पेज की जाँच करें।',
  ],
  'Digital Marketing': [
    'HubSpot Academy · Digital Marketing',
    'https://academy.hubspot.com/courses/digital-marketing',
    'Draft a content calendar and measurement plan.',
    'सामग्री कैलेंडर और मूल्यांकन योजना बनाएँ।',
  ],
  CAD: [
    'FreeCAD · Tutorials',
    'https://wiki.freecad.org/Tutorials',
    'Model and dimension a storage box.',
    'भंडारण डिब्बे का मॉडल बनाएँ और माप लिखें।',
  ],
}
export const nco: Record<string, string> = {
  Python: '2514 · Application programming',
  'UX Design': '2513.0201 · User interface development',
  'Digital Marketing': '2431 · Marketing and advertising',
  'Inventory Management': '4321.0103 · Inventory management',
  'Technical Support': '3512 · ICT support',
  'Medical Coding': '3252 · Health records',
  'Health Informatics': '3252 · Health records',
  'Financial Modelling': '2413 · Financial analysis',
  'Risk Analysis': '2413 · Financial analysis',
  CAD: '3118 · Drafting',
  JavaScript: '2513.0101 · Web developer',
  SQL: '2522.0100 · Database administrator',
  'Data Engineering': '2522.0100 · Database administrator',
  'Cloud Computing': '2523 · Computer network professionals',
  DevOps: '2523 · Computer network professionals',
}
