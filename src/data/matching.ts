import reference from '../../public/data/reference.json' with { type: 'json' }
const roles = Object.entries(reference.roles)
const aliases: Record<string, string[]> = {
  'Generative AI': ['genai', 'generative artificial intelligence', 'llms', 'llm', 'जनरेटिव एआई'],
  'Cloud Computing': ['aws', 'azure', 'google cloud', 'gcp', 'cloud computing', 'क्लाउड कंप्यूटिंग'],
  Cybersecurity: ['cyber security', 'information security', 'साइबर सुरक्षा'],
  'Data Engineering': ['data engineer', 'etl', 'apache spark', 'data pipelines'],
  'Data Analytics': ['data analysis', 'power bi', 'tableau', 'डेटा विश्लेषण'],
  'Machine Learning': ['pytorch', 'scikit-learn', 'tensorflow', 'मशीन लर्निंग'],
  Python: ['python3', 'पाइथन', 'पायथन'],
  SQL: ['structured query language', 'mysql', 'postgresql', 'एसक्यूएल'],
  JavaScript: ['js', 'जावास्क्रिप्ट'],
  DevOps: ['ci/cd', 'kubernetes', 'docker'],
  'UX Design': ['user experience', 'figma'],
  CAD: ['autocad', 'computer aided design'],
  'Digital Marketing': ['search engine optimization', 'seo'],
  'Oracle Java': ['java'],
  'Structured query language SQL': ['sql'],
  'Microsoft Excel': ['excel'],
  'Microsoft Power BI': ['power bi'],
  'Amazon Web Services AWS software': ['aws'],
  'Microsoft Azure software': ['azure'],
  'Node.js': ['nodejs'],
  'Microsoft SQL Server': ['sql server'],
  'Hypertext markup language HTML': ['html'],
  'Cascading style sheets CSS': ['css'],
  React: ['reactjs', 'react.js'],
  Go: ['golang', 'go programming'],
}
const tech = [...new Set(roles.flatMap(([, r]) => r.terms))]
const idf = new Map(
  tech.map((term) => [
    term,
    1 + Math.log((roles.length + 1) / (1 + roles.filter(([, r]) => r.terms.includes(term)).length)),
  ]),
)
const patterns = new Map<string, RegExp>()
function has(text: string, name: string) {
  let re = patterns.get(name)
  if (!re) {
    const synonyms = Object.hasOwn(aliases, name) ? aliases[name] : []
    const phrases = [...(name === 'Go' ? [] : [name]), ...synonyms].map((s) =>
      s.replace(/[.*+?^$}{()|[\]\\]/g, '\\$&'),
    )
    re = new RegExp('(?:^|[^\\p{L}\\p{N}])(?:' + phrases.join('|') + ')(?![\\p{L}\\p{N}])', 'iu')
    if (patterns.size < 2000) patterns.set(name, re)
  }
  return re.test(text)
}
export function extract(text: string, skills: string[]) {
  const clean = text.normalize('NFKC').replace(/\s+/g, ' ')
  const detected = skills.filter((name) => has(clean, name))
  const terms = tech.filter((name) => has(clean, name))
  return { detected, terms }
}
// Binary TF-IDF cosine retrieval from occupation skill sets. The query contains only known terms.
export function nearest(terms: string[]) {
  const norm = (items: string[]) => Math.sqrt(items.reduce((s, t) => s + (idf.get(t) ?? 1) ** 2, 0))
  const size = norm(terms)
  if (!size) return []
  return roles
    .map(([code, r]) => {
      const matched = r.terms.filter((t) => terms.includes(t))
      return { code, title: r.title, matched, score: norm(matched) ** 2 / (size * norm(r.terms)) }
    })
    .filter((r) => r.matched.length >= Math.min(terms.length, 2))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
}
