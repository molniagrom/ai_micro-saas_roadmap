import { useEffect, useState } from 'react'
import { modules } from '@/entities/course'
import { translate, type Language } from '@/shared/i18n'

const sections = [
  { id: 'program', icon: 'grid', title: ['Программа курса', 'Course program', 'Program kursu'] },
  { id: 'roadmap', icon: 'map', title: ['Дорожная карта', 'Roadmap', 'Plan działania'] },
  { id: 'checklist', icon: 'checkSquare', title: ['Чек-лист', 'Checklist', 'Lista zadań'] },
  { id: 'glossary', icon: 'book', title: ['Словарь', 'Glossary', 'Słownik'] },
] as const

export function useCourseRoute(language: Language) {
  const [hash, setHash] = useState(() => window.location.hash.slice(1))
  const currentModule = modules.find(module => module.id === hash)
  const section = sections.find(section => section.id === hash) ?? sections[0]
  const title = translate(language, currentModule?.title ?? section.title)
  const navigation = sections.map(section => ({ ...section, title: translate(language, section.title) }))

  useEffect(() => {
    function handleHashChange() {
      setHash(window.location.hash.slice(1))
      window.scrollTo(0, 0)
      requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }))
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    document.title = title + ' · AI Micro-SaaS'
  }, [title])

  return { currentModule, sectionId: section.id, title, navigation }
}
