import { en, type Messages } from './en'
import { de } from './de'
import { es } from './es'

// To add a language: create `<code>.ts` exporting a `Messages` object and register it here.
// The URL prefix (`/en`, `/de`, ...) is the locale code.
export const messages = { en, de, es } satisfies Record<string, Messages>

export type Locale = keyof typeof messages
export const LOCALES = Object.keys(messages) as Locale[]
export const DEFAULT_LOCALE: Locale = 'en'

export const isLocale = (value: string | undefined): value is Locale =>
  value !== undefined && Object.hasOwn(messages, value)

// First browser language we support, else DEFAULT_LOCALE.
export function detectLocale(): Locale {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.split('-')[0].toLowerCase()
    if (isLocale(base)) return base
  }
  return DEFAULT_LOCALE
}

export type { Messages }
