import taxonomy from '../../public/data/taxonomy.v4.json' with { type: 'json' }
export type Item = {
  name: string
  aliases: string[]
  family: string
  role?: string
  industry?: string
  requires: string[]
  label?: string
  task: string
  hi: string
  url: string
  nco?: string
  related?: string
}
export const catalog: Item[] = taxonomy.skills
export const byName = new Map(catalog.map((s) => [s.name, s]))
