import model from '../../public/data/potion.json' with { type: 'json' }
import { roles } from './adapters/index.ts'
const weights = Int8Array.from(atob(model.weights), (c) => c.charCodeAt(0))
const scales = new Float32Array(Uint8Array.from(atob(model.scales), (c) => c.charCodeAt(0)).buffer)
const vocab = model.vocab as Record<string, number>
export function embed(text: string) {
  const v = new Float32Array(64)
  for (const token of text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .match(/[a-z0-9]+/g) ?? []) {
    if (token.length > 100) continue
    const ids: number[] = []
    let pos = 0
    while (pos < token.length) {
      let end = token.length
      while (end > pos) {
        let key = (pos ? '##' : '') + token.slice(pos, end)
        if (Object.hasOwn(vocab, key)) {
          ids.push(vocab[key])
          break
        }
        end--
      }
      if (end === pos) {
        ids.length = 0
        break
      }
      pos = end
    }
    for (const id of ids) for (let j = 0; j < 64; j++) v[j] += weights[id * 64 + j] * scales[id]
  }
  const norm = Math.hypot(...v) || 1
  return v.map((x) => x / norm)
}
const dot = (a: Float32Array, b: Float32Array) => a.reduce((n, x, i) => n + x * b[i], 0)
const index = Object.values(roles).map((r) => ({
  name: r.title,
  v: embed(r.title + ' ' + r.terms.slice(0, 8).join(' ')),
}))
export function semantic(text: string, names: string[]) {
  const parts = text
    .slice(0, 12000)
    .split(/[.;•\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 5)
    .slice(0, 60)
    .map(embed)
  const full = embed(text.slice(0, 12000))
  const skills = names
    .slice(0, 500)
    .map((name) => {
      const v = embed(name)
      return { name, score: Math.max(0, ...parts.map((p) => dot(p, v))) }
    })
    .filter((v) => v.score >= 0.48)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
  const occupations = index
    .map(({ name, v }) => ({ name, score: dot(full, v) }))
    .filter((v) => v.score >= 0.32)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
  return { skills, occupations }
}
