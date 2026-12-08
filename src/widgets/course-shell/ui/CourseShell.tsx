import { useEffect, useState, type ReactNode } from 'react'
import { trainingProject } from '@/entities/course'
import { describeProgress, ProgressBar } from '@/features/course-progress'
import { languages, translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import './course-shell.css'

type NavigationItem = { id: string; icon: string; title: string }

type CourseShellProps = {
  children: ReactNode
  navigation: readonly NavigationItem[]
  activeNav: string
  title: string
  language: Language
  onLanguageChange: (language: Language) => void
  theme: 'light' | 'dark'
  toggleTheme: () => void
  done: number
}

export function CourseShell({
  children, navigation, activeNav, title, language, onLanguageChange, theme, toggleTheme, done,
}: CourseShellProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const t = translator(language)
  const { percent, progressLabel, doneLabel } = describeProgress(done, language)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    const handleHashChange = () => setMenuOpen(false)
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`} id="course-navigation">
      <a href="#program" className="brand" onClick={closeMenu}>
        <span className="brand-icon"><Icon name="rocket" size={24} /></span>
        <span><strong>AI Micro-SaaS</strong><small>{t('ПРАКТИЧЕСКИЙ КУРС', 'PRACTICAL COURSE', 'KURS PRAKTYCZNY')}</small></span>
      </a>
      <nav aria-label={t('Разделы курса', 'Course sections', 'Sekcje kursu')}>
        {navigation.map(item => <a key={item.id} href={`#${item.id}`} className={item.id === activeNav ? 'active' : undefined}
          aria-current={item.id === activeNav ? 'page' : undefined} onClick={closeMenu}>
          <Icon name={item.icon} size={19} />{item.title}
        </a>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-progress">
          <div><span>{progressLabel}</span><strong>{percent}%</strong></div>
          <ProgressBar done={done} label={progressLabel} />
          <small>{doneLabel}</small>
        </div>
        <p><Icon name="target" size={16} /><span>{trainingProject}</span></p>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb">
          <button className="menu-toggle" type="button" aria-controls="course-navigation" aria-expanded={menuOpen}
            aria-label={t('Меню курса', 'Course menu', 'Menu kursu')} onClick={() => setMenuOpen(current => !current)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
          <span className="crumb-course">AI Micro-SaaS</span><span className="crumb-divider"><Icon name="chevron" size={13} /></span>
          <strong>{title}</strong>
        </div>
        <div className="topbar-controls">
          <button className="theme-toggle" type="button" aria-pressed={theme === 'dark'}
            aria-label={t('Тёмная тема', 'Dark theme', 'Ciemny motyw')}
            title={theme === 'dark' ? t('Включить светлую тему', 'Switch to light theme', 'Włącz jasny motyw') : t('Включить тёмную тему', 'Switch to dark theme', 'Włącz ciemny motyw')}
            onClick={toggleTheme}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
          <label className="language-control">
            <Icon name="globe" size={17} />
            <select aria-label={t('Язык интерфейса', 'Interface language', 'Język interfejsu')} value={language} onChange={event => {
              const selected = languages.find(item => item === event.target.value)
              if (selected) onLanguageChange(selected)
            }}>
              <option value="ru">RU</option><option value="en">EN</option><option value="pl">PL</option>
            </select>
            <Icon name="down" size={13} />
          </label>
        </div>
      </header>
      {menuOpen && <button className="menu-backdrop" type="button" aria-label={t('Закрыть меню', 'Close menu', 'Zamknij menu')} onClick={closeMenu} />}
      <main id="main" tabIndex={-1} className="content">
        {children}
      </main>
      <footer className="app-footer">AI Micro-SaaS <span>·</span> {trainingProject}</footer>
    </div>
  </div>
}
