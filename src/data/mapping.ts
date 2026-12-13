import Papa from 'papaparse'
import { headers } from './csv.ts'
export const fields = [...headers, 'country', 'city', 'capacity']
export function remap(text: string, mapping: string[]) {
  const table = Papa.parse<string[]>(text, { delimiter: ',', skipEmptyLines: 'greedy' })
  const [head, ...rows] = table.data
  if (
    table.errors.length ||
    !head ||
    mapping.length !== head.length ||
    mapping.some((k) => !fields.includes(k)) ||
    rows.some((r) => r.length !== head.length)
  )
    throw Error('Map every column once and check row lengths. Remove extra fields first.')
  return Papa.unparse([mapping, ...rows])
}
