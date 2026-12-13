import Papa from 'papaparse'
export function parseCohort(input: string) {
  const { data, errors } = Papa.parse<string[]>(input, { delimiter: ',', skipEmptyLines: 'greedy' })
  const header = data.shift()
  if (
    errors.length ||
    header?.length !== 2 ||
    header[0] !== 'skill' ||
    header[1] !== 'count' ||
    !data.length
  )
    throw Error('Expected skill,count')
  const result = new Map<string, number>()
  for (const row of data) {
    const skill = row[0].trim()
    if (
      row.length !== 2 ||
      !skill ||
      skill.length > 80 ||
      result.has(skill) ||
      !/^\d{1,8}$/.test(row[1]) ||
      Number(row[1]) < 5
    )
      throw Error('Invalid aggregate')
    result.set(skill, Number(row[1]))
  }
  return result
}
