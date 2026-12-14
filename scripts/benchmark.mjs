import { openings } from '../src/data/adapters/index.ts'
import { evaluate, rollingOrigins } from '../src/data/market.ts'
const h = openings.rows.map((p) => ({ ...p, demand: p.demand * 1000, supply: 0 }))
for (const k of [3, 6, 12]) {
  const rows = rollingOrigins(h, k)
  console.log(k, rows[0].origin, rows.at(-1).origin, JSON.stringify(evaluate(h, k)))
  if (process.argv.includes('--origins')) console.table(rows)
}
