import {
  GraduationCap,
  Globe2,
  ScanText,
  BookOpen,
  BriefcaseBusiness,
  Compass,
  LayoutDashboard,
  Lightbulb,
  Map,
  TrendingUp,
} from 'lucide-react'

export const pages = {
  overview: [
    'Overview',
    LayoutDashboard,
    'Market overview',
    'Track skill demand, talent supply, and emerging gaps across India.',
  ],
  personal: [
    'My Skills',
    ScanText,
    'My Skills',
    'Compare skills privately with your selected market or a job description.',
  ],
  skills: [
    'Skill explorer',
    Compass,
    'Skill explorer',
    'Explore Indian technology job postings by skill.',
  ],
  forecast: [
    'Forecast',
    TrendingUp,
    'Demand forecast',
    'Check observed vacancies, forecast limits and benchmark errors.',
  ],
  regions: [
    'Regions',
    Map,
    'Regional comparison',
    'Compare PMKVY training and certification by state or sector.',
  ],
  recommendations: [
    'Recommendations',
    Lightbulb,
    'Recommendations',
    'Explore free learning resources for skills mentioned in job postings.',
  ],
  institutions: [
    'Institutions',
    GraduationCap,
    'Institution dashboard',
    'Compare aggregate student skill counts with the selected posting sample.',
  ],
  openings: [
    'Job openings',
    BriefcaseBusiness,
    'Job openings forecast',
    'Explore the latest published U.S. job openings and a 6 or 12-month outlook.',
  ],
  world: [
    'Global data',
    Globe2,
    'Global data',
    'Explore published indicators and occupational references.',
  ],
  data: [
    'Data & methodology',
    BookOpen,
    'Data & methodology',
    'Understand the sources, calculations, and limits of SkillSignal.',
  ],
} as const
export type Page = keyof typeof pages
export const keys = Object.keys(pages) as Page[]
export const route = () => keys.find((k) => location.hash === '#' + k) ?? 'overview'
