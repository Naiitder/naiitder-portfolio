// GitHub Pages only serves static files, so a direct visit to /<base>/en would 404.
// Copy the SPA entry to each locale folder (served with 200, indexable) and to 404.html
// (catch-all for any other path, which the router then redirects to a locale).
// Keep LOCALES in sync with src/i18n.
import { copyFileSync, mkdirSync } from 'node:fs'

const LOCALES = ['en', 'de', 'es']
const index = 'dist/index.html'

copyFileSync(index, 'dist/404.html')
for (const l of LOCALES) {
  mkdirSync(`dist/${l}`, { recursive: true })
  copyFileSync(index, `dist/${l}/index.html`)
}
