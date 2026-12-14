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
    'Compare monthly skill counts, demand growth, and related roles.',
  ],
  forecast: [
    'Forecast',
    TrendingUp,
    'Demand forecast',
    'Explore illustrative demand projections and their confidence ranges.',
  ],
  regions: [
    'Regions',
    Map,
    'Regional comparison',
    'Compare the latest demand, supply, and skill gaps by region.',
  ],
  recommendations: [
    'Recommendations',
    Lightbulb,
    'Recommendations',
    'Explore learning paths based on the largest skill shortages.',
  ],
  institutions: [
    'Institutions',
    GraduationCap,
    'Institution dashboard',
    'Compare aggregate student skill counts with local demand.',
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
    'Published indicators and occupational references, separate from demo skill counts.',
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
