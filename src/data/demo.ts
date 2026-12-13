import { catalog } from './catalog.ts'
import { expanded, demoMonths, type RecordRow } from './market.ts'

// Each skill has an end-of-period volume weight, annual growth and supply ratio.
const skills: [string, number, number, number][] = [
  ['LLM Applications', 18, 0.521, 0.47],
  ['Cloud Computing', 15, 0.471, 0.64],
  ['Cybersecurity', 14, 0.437, 0.58],
  ['Data Engineering', 16, 0.403, 0.68],
  ['Machine Learning', 17, 0.366, 0.67],
  ['Python', 10, 0.256, 0.91],
  ['SQL', 9, 0.131, 0.98],
  ['Data Analytics', 14, 0.294, 0.84],
  ['JavaScript', 12, 0.156, 0.92],
  ['DevOps', 11, 0.321, 0.73],
  ['Risk Analysis', 12, 0.183, 0.76],
  ['Financial Modelling', 10, 0.144, 0.88],
  ['Industrial Automation', 15, 0.307, 0.63],
  ['CAD', 12, -0.043, 1.09],
  ['Quality Control', 11, 0.084, 0.93],
  ['Supply Chain Planning', 11, 0.203, 0.82],
  ['Inventory Management', 10, -0.198, 1.08],
  ['Solar Installation', 14, 0.341, 0.61],
  ['Energy Auditing', 10, 0.174, 0.78],
  ['Health Informatics', 13, 0.302, 0.7],
  ['Medical Coding', 12, 0.09, 0.86],
  ['Digital Marketing', 11, 0.123, 0.98],
  ['UX Design', 10, 0.185, 0.85],
  ['Technical Support', 8, -0.254, 1.13],
]

const sectors: [string, string, number[]][] = [
  ['Technology', 'AI Engineer', [0, 4, 5]],
  ['Technology', 'Data Engineer', [3, 6, 5, 1]],
  ['Technology', 'Cloud Engineer', [1, 9, 2]],
  ['Technology', 'Software Developer', [8, 5, 9, 0]],
  ['Technology', 'Security Analyst', [2, 1, 23]],
  ['Financial Services', 'Risk Analyst', [10, 11, 7, 6]],
  ['Financial Services', 'Data Scientist', [4, 3, 0, 7]],
  ['Financial Services', 'Security Analyst', [2, 10]],
  ['Manufacturing', 'Automation Engineer', [12, 13, 5]],
  ['Manufacturing', 'Process Engineer', [14, 12, 15]],
  ['Retail & Logistics', 'Operations Analyst', [16, 15, 7]],
  ['Retail & Logistics', 'Marketing Specialist', [21, 22, 7]],
  ['Healthcare', 'Health Data Analyst', [19, 6, 20]],
  ['Healthcare', 'Operations Analyst', [19, 14, 16]],
  ['Energy', 'Solar Technician', [17, 13]],
  ['Energy', 'Energy Analyst', [18, 17, 7]],
]

for (const item of catalog) {
  if (!item.role || !item.industry) continue
  const id = skills.length
  skills.push([item.name, 4 + (id % 6), 0.04 + ((id * 17) % 34) / 100, 0.62 + (id % 12) * 0.04])
  let group = sectors.find((r) => r[1] === item.role)
  if (!group) {
    group = [item.industry, item.role, []]
    sectors.push(group)
  }
  group[2].push(id)
}
export const places: Record<string, string[][]> = {
  India: [
    ['Karnataka', 'Bengaluru'],
    ['Maharashtra', 'Mumbai'],
    ['Telangana', 'Hyderabad'],
    ['Tamil Nadu', 'Chennai'],
    ['Delhi', 'New Delhi'],
    ['Gujarat', 'Ahmedabad'],
    ['West Bengal', 'Kolkata'],
    ['Kerala', 'Kochi'],
    ['Andaman and Nicobar Islands', 'Sri Vijaya Puram'],
    ['Andhra Pradesh', 'Visakhapatnam'],
    ['Arunachal Pradesh', 'Itanagar'],
    ['Assam', 'Guwahati'],
    ['Bihar', 'Patna'],
    ['Chandigarh', 'Chandigarh'],
    ['Chhattisgarh', 'Raipur'],
    ['Dadra and Nagar Haveli and Daman and Diu', 'Daman'],
    ['Goa', 'Panaji'],
    ['Haryana', 'Gurugram'],
    ['Himachal Pradesh', 'Shimla'],
    ['Jammu and Kashmir', 'Srinagar'],
    ['Jharkhand', 'Ranchi'],
    ['Ladakh', 'Leh'],
    ['Lakshadweep', 'Kavaratti'],
    ['Madhya Pradesh', 'Indore'],
    ['Manipur', 'Imphal'],
    ['Meghalaya', 'Shillong'],
    ['Mizoram', 'Aizawl'],
    ['Nagaland', 'Kohima'],
    ['Odisha', 'Bhubaneswar'],
    ['Puducherry', 'Puducherry'],
    ['Punjab', 'Ludhiana'],
    ['Rajasthan', 'Jaipur'],
    ['Sikkim', 'Gangtok'],
    ['Tripura', 'Agartala'],
    ['Uttar Pradesh', 'Lucknow'],
    ['Uttarakhand', 'Dehradun'],
  ],
  'United States': [
    ['California', 'San Francisco'],
    ['Texas', 'Austin'],
    ['New York', 'New York City'],
    ['Washington', 'Seattle'],
  ],
  'United Kingdom': [
    ['England', 'London'],
    ['Scotland', 'Edinburgh'],
    ['Wales', 'Cardiff'],
    ['Northern Ireland', 'Belfast'],
  ],
  Canada: [
    ['Ontario', 'Toronto'],
    ['British Columbia', 'Vancouver'],
    ['Quebec', 'Montréal'],
  ],
  Germany: [
    ['Berlin', 'Berlin'],
    ['Bavaria', 'Munich'],
    ['Hesse', 'Frankfurt'],
  ],
  Brazil: [
    ['São Paulo', 'São Paulo'],
    ['Rio de Janeiro', 'Rio de Janeiro'],
    ['Bahia', 'Salvador'],
  ],
  Australia: [
    ['New South Wales', 'Sydney'],
    ['Victoria', 'Melbourne'],
    ['Queensland', 'Brisbane'],
  ],
  Kenya: [
    ['Nairobi', 'Nairobi'],
    ['Mombasa', 'Mombasa'],
    ['Kisumu', 'Kisumu'],
  ],
  Japan: [
    ['Tokyo', 'Tokyo'],
    ['Osaka', 'Osaka'],
    ['Aichi', 'Nagoya'],
  ],
}
export const territories = new Set([
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
])
const weights: [string, number][] = [
  ['Karnataka', 1.5],
  ['Maharashtra', 1.39],
  ['Telangana', 1.12],
  ['Tamil Nadu', 1.07],
  ['Delhi NCR', 1.02],
  ['Gujarat', 0.78],
  ['West Bengal', 0.67],
  ['Kerala', 0.55],
]

// Seasonal variation shared by the series. No live or individual data.
const demandCycle = [1, 1.072, 1.004, 1.098, 1.023, 1.084, 1.158, 1.059, 1.14, 1.078, 1.122, 1.19]
const supplyCycle = [1, 1.066, 1.003, 1.074, 1.025, 1.095, 1.134, 1.055, 1.123, 1.105, 1.13, 1.17]

const extra: Record<string, string> = {
  Maharashtra: 'Pune',
  California: 'Los Angeles',
  England: 'Manchester',
  Ontario: 'Ottawa',
  Bavaria: 'Nuremberg',
  Victoria: 'Geelong',
  'São Paulo': 'Campinas',
  Kerala: 'Thiruvananthapuram',
  Gujarat: 'Surat',
  'Tamil Nadu': 'Coimbatore',
  Osaka: 'Sakai',
}

export function compactDemo(country = 'India') {
  const rows: RecordRow[] = []
  for (let m = -24; m < 12; m++) {
    let cursor = 0
    const t = ((m + 24) % 12) / 11
    places[country].forEach(([region, city], r) => {
      const weight =
        (weights[r]?.[1] ?? (territories.has(region) ? 0.11 : 0.19 + ((r * 37) % 81) / 100)) *
        (country === 'India' ? 1 : 0.42 + Math.abs(Math.cos(country.charCodeAt(0) + r)) * 0.64)
      sectors.forEach(([industry, occupation, ids], i) => {
        ids.forEach((id) => {
          const [skill, volume, growth, ratio] = skills[id]
          const scale =
            (1 + Math.floor(m / 12) * (0.06 + growth * 0.13)) *
            weight *
            volume *
            25 *
            (1 + 0.24 * Math.cos(i * 4 + r + id))
          const seasonal = Math.sin(t * Math.PI) * Math.cos(id + m * 1.6)
          const demand =
            ((scale * (1 + t * growth)) / (1 + growth)) *
            (demandCycle[(m + 24) % 12] / 1.19 + 0.082 * seasonal) *
            (1 + (1 - t) * ((r % 8) - 3.5) * 0.018)
          const supply =
            scale *
            ratio *
            (0.81 + 0.19 * t) *
            (supplyCycle[(m + 24) % 12] / 1.17 - 0.03 * seasonal) *
            (1 + 0.11 * Math.sin(r * 2 + i) + ((r % 8) - 3.5) * 0.024)
          const put = (place: string, d: number, s: number, c: number) => {
            const i = cursor++
            const row = (rows[i] ??= {
              month: demoMonths.at(-1)!,
              country,
              city: place,
              region,
              industry,
              occupation,
              skill,
              demand: 0,
              supply: 0,
              samples: new Uint16Array(demoMonths.length * 3),
            })
            const j = (m + 24) * 3
            row.samples![j] = row.demand = d
            row.samples![j + 1] = row.supply = s
            row.samples![j + 2] = row.capacity = c
          }
          const d = Math.round(demand),
            s = Math.round(supply),
            c = Math.round(scale * (0.06 + 0.03 * Math.cos(id + r)))
          const other = extra[region]
          if (!other) put(city, d, s, c)
          else {
            const share = 0.22 + 0.07 * Math.sin(skill.length),
              d2 = Math.round(d * share),
              s2 = Math.round(s * share),
              c2 = Math.round(c * share)
            put(city, d - d2, s - s2, c - c2)
            put(other, d2, s2, c2)
          }
        })
      })
    })
  }

  return rows
}

export function generateDemo(country = 'India') {
  return Array.from(expanded(compactDemo(country)))
}
