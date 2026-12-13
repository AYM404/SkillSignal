import { readFile, writeFile } from 'node:fs/promises'
const source =
  'https://raw.githubusercontent.com/Vardhan-Systems/vardhan-maps/37c987d00ec536643a894270357e2185097aa48e/src/data/generated/states.low.json'
const file = process.argv[2]
const data = file ? JSON.parse(await readFile(file, 'utf8')) : await (await fetch(source)).json()
// Keep a common scale for every polygon, including remote islands.
const locations = data.features.map(({ geometry, properties: { name, code: id } }) => {
  const rings = geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat()
  let path = ''
  for (const ring of rings) {
    const points = ring
      .map(([lon, lat]) => {
        const x = Math.round((lon - 67) * 30),
          y = Math.round((38 - lat) * 32)
        if (!(x >= 0 && x <= 960 && y >= 0 && y <= 1050)) throw Error(name)
        return x + ',' + y
      })
      .filter((p, i, a) => !i || p !== a[i - 1])
    if (points.at(-1) === points[0]) points.pop()
    if (points.length >= 3) path += 'M' + points.join(' ') + 'Z'
    else if (points.length) path += 'M' + points[0] + 'h1v1h-1Z'
  }
  if (!path) throw Error(name)
  return { name, id, path }
})
if (new Set(locations.map((l) => l.id)).size !== 36) throw Error('Incomplete map')
await writeFile(
  'public/data/india.json',
  JSON.stringify({
    source,
    licence: '© OpenStreetMap contributors, ODbL 1.0',
    viewBox: '0 0 960 1050',
    locations,
  }) + '\n',
)
