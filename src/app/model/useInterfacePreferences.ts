import { useEffect, useLayoutEffect, useState } from 'react'
import { languages, type Language } from '@/shared/i18n'

const languageKey = 'micro-saas-course.language'
const themeKey = 'micro-saas-course.theme'
type Theme = 'light' | 'dark'

function readLanguage(): Language {
  try {
    const saved = localStorage.getItem(languageKey)
    return languages.find(language => language === saved) ?? 'ru'
  } catch {
    return 'ru'
  }
}

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(themeKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* Use the system preference if storage is unavailable. */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useInterfacePreferences() {
  const [language, setLanguage] = useState(readLanguage)
  const [theme, setTheme] = useState(readTheme)

  useEffect(() => {
    document.documentElement.lang = language
    try { localStorage.setItem(languageKey, language) } catch { /* The language remains active on this page. */ }
  }, [language])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    const background = getComputedStyle(root).getPropertyValue('--background').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background)
  }, [theme])

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    try { localStorage.setItem(themeKey, next) } catch { /* The theme remains active on this page. */ }
  }

  return { language, onLanguageChange: setLanguage, theme, toggleTheme }
}
