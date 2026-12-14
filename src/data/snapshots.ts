import state from '../../public/data/pmkvy_by_state.csv?raw'
import sector from '../../public/data/pmkvy_by_sector.csv?raw'
import nov from '../../public/data/jobspiq-2026-11-01.csv?raw'
import dec from '../../public/data/jobspiq-2026-12-01.csv?raw'
import { postings, training } from './publicMarket'
export const states = training(state, 'state')
export const sectors = training(sector, 'sector')
export const skillsIndia = postings(nov, dec)
export const files = { state, sector, nov, dec }
