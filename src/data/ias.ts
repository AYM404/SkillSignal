import snapshot from '../../public/data/ias.json' with { type: 'json' }
export const cadres = snapshot.data.map(({ state, observations }) => {
  const rows = observations.map(({ year, authorised, inPosition }, i) => {
    if (
      year !== [2021, 2024, 2025][i] ||
      ![authorised, inPosition].every((n) => Number.isInteger(n) && n >= 0) ||
      authorised < inPosition
    )
      throw Error('Invalid IAS observation')
    return { year, authorised, inPosition, vacant: authorised - inPosition, url: snapshot.links[i] }
  })
  const latest = rows[2]
  return {
    state,
    rows,
    change: latest.vacant - rows[1].vacant,
    forecast: { year: latest.year + 2, vacant: latest.vacant },
  }
})
