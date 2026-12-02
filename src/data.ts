// Language-neutral content. Translatable text lives in src/i18n.
import type { Locale, Messages } from './i18n'

export const NAME = 'Raúl Junquera Abellán'

export const LINKS = {
  email: 'naiitder.dev@gmail.com',
  linkedin: 'https://www.linkedin.com/in/raul-junquera-abellan/',
  github: 'https://github.com/Naiitder',
}

// No German CV yet: German visitors get the English one.
export const CV_FILES: Record<Locale, string> = {
  en: `${import.meta.env.BASE_URL}docs/curriculum_raul_junquera_en.pdf`,
  de: `${import.meta.env.BASE_URL}docs/curriculum_raul_junquera_en.pdf`,
}

/** The three layers of the hero scene; also used as accent tones across the page. */
export type Layer = 'client' | 'api' | 'data'
export const TONES: Record<Layer, string> = { client: '#7CB4FF', api: '#FF9F43', data: '#3DDC97' }
export const MUTED_TONE = '#9AA7B8'

export interface Project {
  id: keyof Messages['projects']
  name: string
  kind: keyof Messages['types']
  tone: string
  stack: string[]
  image?: string
  live?: string
  code?: string
}

export const PROJECTS: Project[] = [
  {
    id: 'carpentry',
    name: 'CarpentryProject',
    kind: 'app3d',
    tone: TONES.client,
    stack: ['React', 'TypeScript', 'Babylon.js'],
    image: `${import.meta.env.BASE_URL}images/carpentry-project-BG.png`,
    live: 'https://ardis-wood3d.vercel.app/',
  },
  { id: 'aszen', name: 'Aszen', kind: 'mobile', tone: TONES.data, stack: ['Flutter', 'Dart'] },
  {
    id: 'michi',
    name: 'Michi-Mechanika',
    kind: 'game',
    tone: MUTED_TONE,
    stack: ['Unity', 'C#'],
    code: 'https://github.com/Naiitder/Michi-Mechanika',
  },
  {
    id: 'siege',
    name: 'SiegeOfShadows',
    kind: 'game',
    tone: MUTED_TONE,
    stack: ['Unity', 'C#'],
    code: 'https://github.com/Naiitder/SiegeOfShadows',
  },
]

export interface YearMonth {
  y: number
  /** 0-based, like Date#getMonth. */
  m: number
}

export const WORK: { from: YearMonth; to: YearMonth | null; org: string }[] = [
  { from: { y: 2025, m: 8 }, to: null, org: 'Prosolid 3D Software' },
  { from: { y: 2024, m: 11 }, to: { y: 2025, m: 5 }, org: 'Prosolid 3D Software' },
]

export const EDUCATION: { from: number; to: number; org: string }[] = [
  { from: 2023, to: 2025, org: 'IES Salvador Gadea' },
  { from: 2020, to: 2022, org: 'Progresa Formación' },
]

/** Stack groups; `key` ties a group to a hero layer for the filter, 'lang' lists spoken languages. */
export const SKILLS: { key: Layer | 'lang'; path: string; items: string[] | 'spoken' }[] = [
  { key: 'client', path: '~/frontend', items: ['TypeScript', 'JavaScript', 'React', 'three.js', 'Babylon.js', 'Flutter'] },
  { key: 'api', path: '~/backend', items: ['Java', 'C#', 'Python', 'SQL'] },
  { key: 'data', path: '~/tools', items: ['Git', 'Docker', 'Vite'] },
  { key: 'lang', path: '~/i18n', items: 'spoken' },
]
