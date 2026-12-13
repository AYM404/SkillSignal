import { fetchOpenings } from '../src/data/openings.ts'
import { writeFile, readFile } from 'node:fs/promises'
const path = 'public/data/openings.json'
const previous = JSON.parse(await readFile(path, 'utf8').catch(() => '{}'))
const data = await fetchOpenings(previous.rows?.at(-1)?.month)
console.log(data.checked, data.rows.length, data.rows.at(-1))
await writeFile(path, JSON.stringify(data) + '\n')
