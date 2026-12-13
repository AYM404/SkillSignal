import { extract } from './matching.ts'
import type { Summary } from './market.ts'

import { catalog } from './catalog.ts'
export const foundations: Record<string, string[]> = Object.fromEntries(
  catalog.map((s) => [s.name, s.requires]),
)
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
export const courses: Record<string, [string, string, string, string]> = Object.fromEntries(
  catalog.map((s) => [
    s.name,
    [s.label || new URL(s.url).hostname + ' · ' + s.family, s.url, s.task, s.hi],
  ]),
)
export const nco: Record<string, string> = Object.fromEntries(
  catalog.flatMap((s) => (s.nco ? [[s.name, s.nco]] : [])),
)
