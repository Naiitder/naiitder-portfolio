// Language-neutral content. Translatable text lives in src/i18n.
import type { Locale, Messages } from './i18n'

export const NAME = 'Raul Junquera Abellan'
export const ROLE = 'GAME DEVELOPER'
export const PARTICLE_COUNT = 16000

export const LINKS = {
  email: 'naiitder.dev@gmail.com',
  linkedin: 'https://www.linkedin.com/in/raul-junquera-abellan/',
  github: 'https://github.com/Naiitder',
  itch: 'https://naitder.itch.io/',
}

export const CV_FILES: Record<Locale, string> = {
  es: '/docs/curriculum_raul_junquera_es.pdf',
  en: '/docs/curriculum_raul_junquera_en.pdf',
}

export interface Project {
  id: string
  /** Key into `Messages['projects']` for the description; missing → placeholder. */
  key: keyof Messages['projects'] | null
  /** null → translated placeholder (`Messages['horror']`). */
  name: string | null
  kind: keyof Messages['types']
  tag: string
  stack: string[]
  cover?: string
  live?: string
  code?: string
}

export const projectName = (p: Project, t: Messages) => p.name ?? t.horror

export const PROJECTS: Project[] = [
  {
    id: 'P-01',
    key: 'carpentry',
    name: 'CarpentryProject',
    kind: 'app3d',
    tag: 'BABYLON.JS',
    stack: ['Babylon.js', 'React', 'TypeScript'],
    cover: '/images/carpentry-project-BG.png',
    live: 'https://ardis-wood3d.vercel.app/',
  },
  { id: 'P-02', key: 'aszen', name: 'Aszen', kind: 'mobile', tag: 'FLUTTER', stack: ['Flutter'] },
  {
    id: 'P-03',
    key: 'michi',
    name: 'Michi-Mechanika',
    kind: 'game',
    tag: 'UNITY',
    stack: ['Unity'],
    code: 'https://github.com/Naiitder/Michi-Mechanika',
  },
  {
    id: 'P-04',
    key: 'siege',
    name: 'SiegeOfShadows',
    kind: 'game',
    tag: 'UNITY',
    stack: ['Unity'],
    code: 'https://github.com/Naiitder/SiegeOfShadows',
  },
  { id: 'P-05', key: null, name: 'Delayed', kind: 'game', tag: 'UNITY', stack: ['Unity'] },
  { id: 'P-06', key: null, name: null, kind: 'game', tag: 'UNREAL', stack: ['Unreal Engine'] },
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

export const SKILLS: (string[] | 'langs')[] = [
  ['C#', 'C++', 'TypeScript', 'JavaScript', 'Java', 'Python', 'SQL'],
  ['Unity', 'Unreal Engine', 'Three.js', 'React', 'Flutter'],
  ['Git', 'Docker'],
  'langs',
]
