import { useEffect } from 'react'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import Portfolio from './Portfolio'
import { detectLocale, isLocale } from './i18n'

// URL prefix selects the language: /en, /de, /es. Anything else redirects to the detected locale.
function LocaleRoute() {
  const { lang } = useParams()
  const valid = isLocale(lang)

  useEffect(() => {
    if (valid) document.documentElement.lang = lang
  }, [valid, lang])

  if (!valid) return <Navigate to={`/${detectLocale()}`} replace />
  return <Portfolio locale={lang} />
}

export default function App() {
  return (
    <Routes>
      <Route path="/:lang" element={<LocaleRoute />} />
      <Route path="*" element={<Navigate to={`/${detectLocale()}`} replace />} />
    </Routes>
  )
}
