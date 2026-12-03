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
  es: `${import.meta.env.BASE_URL}docs/curriculum_raul_junquera_es.pdf`,
}

/** The three layers of the hero scene; also used as accent tones across the page. */
export type Layer = 'client' | 'api' | 'data'
export const TONES: Record<Layer, string> = { client: '#7CB4FF', api: '#FF9F43', data: '#3DDC97' }
export const MUTED_TONE = '#9AA7B8'

/** Screenshot dimensions in px, as exported to public/images; reserves layout space before load. */
export const SHOT_SIZE = { w: 540, h: 1174 }

export const screenshotUrl = (p: Project, locale: Locale, stem: string) =>
  `${import.meta.env.BASE_URL}images/${p.id}/${locale}/${stem}.webp`

/** How many stack items (the key ones, listed first) the project row and panel show; the detail dialog shows all. */
export const KEY_STACK = 4

export interface Project {
  id: keyof Messages['projects']
  name: string
  kind: keyof Messages['types']
  tone: string
  /** Full stack, key technologies first; see KEY_STACK. */
  stack: string[]
  image?: string
  /** App icon shown beside the project name. */
  icon?: string
  /** Screenshot file stems in public/images/<id>/<locale>/<stem>.webp; replace `image` with a carousel. */
  screenshots?: string[]
  live?: string
  github?: string
  appStore?: string
  playStore?: string
}

export const PROJECTS: Project[] = [
  {
    id: 'kontor',
    name: 'Kontor',
    kind: 'fullstack',
    tone: TONES.api,
    icon: `${import.meta.env.BASE_URL}images/kontor/logo.webp`,
    stack: ['Java', 'Spring Boot', 'PostgreSQL', 'React', 'TypeScript', 'Docker', 'OpenAPI', 'GitHub Actions'],
    github: 'https://github.com/Naiitder/kontor',
  },
  {
    id: 'aszen',
    name: 'Aszen',
    kind: 'mobile',
    tone: TONES.data,
    stack: ['Flutter', 'Dart', 'PostgreSQL', 'SQLite', 'Supabase', 'Drift', 'Edge Functions', 'RevenueCat', 'AdMob', 'Sentry', 'OpenAI'],
    icon: `${import.meta.env.BASE_URL}images/aszen/logo.webp`,
    appStore: 'https://apps.apple.com/us/app/aszen/id6815741514',
    playStore: 'https://play.google.com/store/apps/details?id=io.github.naiitder.aszen',
    screenshots: ['01_workout', '02_diet', '03_plan', '04_progress', '05_ai_review', '06_add_food', '07_menus'],
  },
  {
    id: 'michi',
    name: 'Michi-Mechanika',
    kind: 'game',
    tone: MUTED_TONE,
    stack: ['Unity', 'C#'],
    github: 'https://github.com/Naiitder/Michi-Mechanika',
  },
  {
    id: 'siege',
    name: 'SiegeOfShadows',
    kind: 'game',
    tone: MUTED_TONE,
    stack: ['Unity', 'C#'],
    github: 'https://github.com/Naiitder/SiegeOfShadows',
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
