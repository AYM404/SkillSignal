import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const input = process.argv[2] || '.playwright'
const b = await readFile(input + '/model.safetensors')
const offset = 8 + Number(b.readBigUInt64LE())
const header = JSON.parse(b.toString('utf8', 8, offset))
assert.deepEqual(header.embeddings.shape, [29528, 64])
assert.equal(header.embeddings.dtype, 'F32')
const vocab = JSON.parse(await readFile(input + '/tokenizer.json', 'utf8')).model.vocab
const weights = Buffer.alloc(29528 * 64),
  scales = Buffer.alloc(29528 * 4)
for (let i = 0; i < 29528; i++) {
  const row = Array.from({ length: 64 }, (_, j) => b.readFloatLE(offset + 4 * (i * 64 + j)))
  const scale = Math.max(...row.map(Math.abs)) / 127 || 1
  scales.writeFloatLE(scale, i * 4)
  row.forEach((v, j) => weights.writeInt8(Math.round(v / scale), i * 64 + j))
}
await writeFile(
  'public/data/potion.json',
  JSON.stringify({ vocab, weights: weights.toString('base64'), scales: scales.toString('base64') }),
)
