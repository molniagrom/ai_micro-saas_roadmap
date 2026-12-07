import { useEffect, useLayoutEffect, useState } from 'react'
import { glossary, languages, modules, taskId, taskIds, translate, weeks, type CourseModule, type Language } from './course'
import { Icon } from './Icon'
import { Lesson } from './Lesson'
import './App.css'

const progressKey = 'micro-saas-course.progress'
const languageKey = 'micro-saas-course.language'
const themeKey = 'micro-saas-course.theme'
type Theme = 'light' | 'dark'
const pages = [
  { id: 'program', icon: 'grid', title: ['Программа курса', 'Course program', 'Program kursu'] },
  { id: 'roadmap', icon: 'map', title: ['Дорожная карта', 'Roadmap', 'Plan działania'] },
  { id: 'checklist', icon: 'checkSquare', title: ['Чек-лист', 'Checklist', 'Lista zadań'] },
  { id: 'glossary', icon: 'book', title: ['Словарь', 'Glossary', 'Słownik'] },
] as const

function readProgress() {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(progressKey) ?? '[]')
    return new Set(taskIds.filter(id => Array.isArray(saved) && saved.includes(id)))
  } catch {
    return new Set<string>()
  }
}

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

function Progress({ done, label }: { done: number; label: string }) {
  const percent = Math.round(done / taskIds.length * 100)
  return <progress className="progress" max={taskIds.length} value={done} aria-label={label} aria-valuetext={`${percent}%`} />
}

function Orbit() {
  return <div className="orbit-art" aria-hidden="true">
    <div className="orbit-grid" />
    <div className="orbit-ring orbit-outer" />
    <div className="orbit-ring orbit-middle" />
    <div className="orbit-ring orbit-inner" />
    <div className="orbit-core"><Icon name="rocket" size={66} /></div>
    <i className="orbital-dot dot-one" /><i className="orbital-dot dot-two" /><i className="orbital-dot dot-three" />
    <span className="orbit-star star-one">✦</span><span className="orbit-star star-two">✦</span><span className="orbit-star star-three">✧</span>
  </div>
}

function App() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1))
  const [language, setLanguage] = useState(readLanguage)
  const [theme, setTheme] = useState(readTheme)
  const [progress, setProgress] = useState(readProgress)
  const [saveFailed, setSaveFailed] = useState(false)
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'fallback'>('idle')
  const t = (ru: string, en: string, pl: string) => translate(language, [ru, en, pl])
  const currentModule = modules.find(module => module.id === route)
  const page = pages.find(item => item.id === route) ?? pages[0]
  const percent = Math.round(progress.size / taskIds.length * 100)
  const progressLabel = t('Прогресс обучения', 'Learning progress', 'Postęp nauki')
  const doneLabel = t(`Выполнено ${progress.size} из ${taskIds.length} задач`, `${progress.size} of ${taskIds.length} tasks completed`, `Ukończono ${progress.size} z ${taskIds.length} zadań`)
  const nextModule = modules.find(module => module.tasks.some((_, index) => !progress.has(taskId(module, index))))
  const searchText = query.trim().toLocaleLowerCase(language)
  const matchingTerms = glossary.filter(([term, definition]) =>
    `${term} ${translate(language, definition)}`.toLocaleLowerCase(language).includes(searchText))
  const unitHours = t('ч', 'h', 'godz.')
  const weekLabel = (week: string) => {
    const plural = week.includes('–')
    return t(`${plural ? 'Недели' : 'Неделя'} ${week}`, `${plural ? 'Weeks' : 'Week'} ${week}`, `${plural ? 'Tygodnie' : 'Tydzień'} ${week}`)
  }

  useEffect(() => {
    const navigate = () => {
      setRoute(window.location.hash.slice(1))
      setMenu(false)
      window.scrollTo(0, 0)
      requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }))
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = `${translate(language, currentModule?.title ?? page.title)} · AI Micro-SaaS`
    try { localStorage.setItem(languageKey, language) } catch { /* Language remains available for the current session. */ }
  }, [language, currentModule, page])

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

  function toggleTask(id: string) {
    const next = new Set(progress)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setCopyState('idle')
    setProgress(next)
    try {
      localStorage.setItem(progressKey, JSON.stringify([...next]))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }

  function tasks(module: CourseModule) {
    return <div className="task-list">
      {module.tasks.map((task, index) => {
        const id = taskId(module, index)
        const checked = progress.has(id)
        return <label className={checked ? 'checked' : undefined} key={id}>
          <input type="checkbox" checked={checked} onChange={() => toggleTask(id)} />
          <span>{translate(language, task)}</span>
        </label>
      })}
    </div>
  }

  const checklistText = () => [
    `AI Micro-SaaS — ${progressLabel}: ${percent}%`,
    doneLabel,
    ...modules.map(module => [
      translate(language, module.title),
      ...module.tasks.map((task, index) => `- [${progress.has(taskId(module, index)) ? 'x' : ' '}] ${translate(language, task)}`),
    ].join('\n')),
  ].join('\n\n')

  async function copyChecklist() {
    try {
      await navigator.clipboard.writeText(checklistText())
      setCopyState('copied')
    } catch {
      setCopyState('fallback')
    }
  }

  const activeNav = currentModule ? 'program' : page.id
  const moduleIndex = currentModule ? modules.indexOf(currentModule) : -1
  const nextLesson = modules[moduleIndex + 1]

  return <div className="app-shell">
    <aside className={`sidebar ${menu ? 'sidebar-open' : ''}`} id="course-navigation">
      <a href="#program" className="brand" onClick={() => setMenu(false)}>
        <span className="brand-icon"><Icon name="rocket" size={24} /></span>
        <span><strong>AI Micro-SaaS</strong><small>{t('ПРАКТИЧЕСКИЙ КУРС', 'PRACTICAL COURSE', 'KURS PRAKTYCZNY')}</small></span>
      </a>
      <nav aria-label={t('Разделы курса', 'Course sections', 'Sekcje kursu')}>
        {pages.map(item => <a key={item.id} href={`#${item.id}`} className={item.id === activeNav ? 'active' : undefined}
          aria-current={item.id === activeNav ? 'page' : undefined} onClick={() => setMenu(false)}>
          <Icon name={item.icon} size={19} />{translate(language, item.title)}
        </a>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-progress">
          <div><span>{progressLabel}</span><strong>{percent}%</strong></div>
          <Progress done={progress.size} label={progressLabel} />
          <small>{doneLabel}</small>
        </div>
        <p><Icon name="target" size={16} /><span>AI Job Search Assistant</span></p>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb">
          <button className="menu-toggle" type="button" aria-controls="course-navigation" aria-expanded={menu}
            aria-label={t('Меню курса', 'Course menu', 'Menu kursu')} onClick={() => setMenu(current => !current)}><Icon name={menu ? 'close' : 'menu'} /></button>
          <span className="crumb-course">AI Micro-SaaS</span><span className="crumb-divider"><Icon name="chevron" size={13} /></span>
          <strong>{translate(language, currentModule?.title ?? page.title)}</strong>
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
              if (selected) setLanguage(selected)
            }}>
              <option value="ru">RU</option><option value="en">EN</option><option value="pl">PL</option>
            </select>
            <Icon name="down" size={13} />
          </label>
        </div>
      </header>
      {menu && <button className="menu-backdrop" type="button" aria-label={t('Закрыть меню', 'Close menu', 'Zamknij menu')} onClick={() => setMenu(false)} />}
      <main id="main" tabIndex={-1} className="content">
        {saveFailed && <p role="alert" className="notice">{t('Браузер не сохранил прогресс. Отметки действуют до закрытия страницы.', 'The browser could not save progress. Your selections are available until you close the page.', 'Przeglądarka nie zapisała postępu. Zaznaczenia są dostępne do zamknięcia strony.')}</p>}
        {currentModule ? <div className="reading-layout">
          <a href="#program" className="text-link"><Icon name="back" size={17} />{t('К программе', 'Back to the program', 'Wróć do programu')}</a>
          <header className="page-heading">
            <p className="module-meta">{t('Модуль', 'Module', 'Moduł')} {String(moduleIndex + 1).padStart(2, '0')} <span>·</span> {weekLabel(currentModule.week)} <span>·</span> {currentModule.hours} {unitHours}</p>
            <h1>{translate(language, currentModule.title)}</h1>
            <p>{translate(language, currentModule.goal)}</p>
            <p className="theory">{t('Теория', 'Theory', 'Teoria')} {currentModule.theory} {unitHours} · {t('Практика', 'Practice', 'Praktyka')} {currentModule.hours - currentModule.theory} {unitHours}</p>
          </header>
          <Lesson key={currentModule.id} id={currentModule.id} language={language} module />
          <section className="panel module-tasks">
            <h2>{t('Чек-лист модуля', 'Module checklist', 'Lista zadań modułu')}</h2>
            {tasks(currentModule)}
          </section>
          <div className="lesson-footer">
            {moduleIndex > 0 && <a className="button secondary" href={`#${modules[moduleIndex - 1].id}`}><Icon name="back" size={17} />{t('Предыдущий модуль', 'Previous module', 'Poprzedni moduł')}</a>}
            <a className="button primary" href={nextLesson ? `#${nextLesson.id}` : '#checklist'}>{nextLesson ? t('Следующий модуль', 'Next module', 'Następny moduł') : t('Общий чек-лист', 'Course checklist', 'Lista zadań kursu')}<Icon name="arrow" size={17} /></a>
          </div>
        </div> : page.id === 'program' ? <>
          <section className="hero">
            <Orbit />
            <div className="hero-copy">
              <div className="hero-tag"><Icon name="sparkle" size={15} />{t('Бесплатный практический курс', 'Free practical course', 'Bezpłatny kurs praktyczny')}</div>
              <h1>{t('От идеи до запуска', 'From idea to launch', 'Od pomysłu do premiery')}<br /><em>AI Micro-SaaS</em></h1>
              <p>{t('Проверь спрос, создай MVP и привлеки первых пользователей на примере AI Job Search Assistant.', 'Validate demand, build an MVP and find your first users with AI Job Search Assistant as the course project.', 'Sprawdź popyt, zbuduj MVP i pozyskaj pierwszych użytkowników na przykładzie AI Job Search Assistant.')}</p>
              <a className="button hero-button" href={nextModule ? `#${nextModule.id}` : '#checklist'}>
                {progress.size === 0 ? t('Начать обучение', 'Start learning', 'Rozpocznij naukę') : nextModule ? t('Продолжить обучение', 'Continue learning', 'Kontynuuj naukę') : t('Проверить результаты', 'Review results', 'Sprawdź wyniki')}<Icon name="arrow" size={18} />
              </a>
            </div>
          </section>
          <div className="stats">
            {[
              ['calendar', t('10 недель', '10 weeks', '10 tygodni'), t('Продолжительность', 'Duration', 'Czas trwania')],
              ['clock', t('6–8 часов', '6–8 hours', '6–8 godzin'), t('Нагрузка в неделю', 'Per week', 'Tygodniowo')],
              ['layers', t('60–80 часов', '60–80 hours', '60–80 godzin'), t('Общий объём', 'Total study time', 'Łączny czas nauki')],
              ['gift', '0 €', t('Стоимость курса', 'Course price', 'Cena kursu')],
            ].map(([icon, value, label]) => <div className="stat panel" key={icon}>
              <span className="stat-icon"><Icon name={icon} size={21} /></span>
              <div><strong>{value}</strong><span>{label}</span></div>
            </div>)}
          </div>
          <div className="dashboard">
            <section aria-labelledby="program-heading">
              <div className="section-heading"><h2 id="program-heading">{translate(language, pages[0].title)}</h2><p>{t('6 модулей от проверки идеи до первых клиентов', '6 modules from idea validation to your first customers', '6 modułów od weryfikacji pomysłu do pierwszych klientów')}</p></div>
              <div className="module-grid">
                {modules.map((module, index) => {
                  const complete = module.tasks.every((_, i) => progress.has(taskId(module, i)))
                  return <a className="module-card panel" href={`#${module.id}`} key={module.id}>
                    <div className="module-card-top"><span className={`module-icon ${module.color}`}><Icon name={module.icon} size={22} /></span><span className={`module-number ${complete ? 'complete' : ''}`}>{complete ? <><Icon name="check" size={13} />{t('Готово', 'Complete', 'Ukończono')}</> : `${t('Модуль', 'Module', 'Moduł')} ${String(index + 1).padStart(2, '0')}`}</span></div>
                    <h3>{translate(language, module.title)}</h3>
                    <p>{translate(language, module.goal)}</p>
                    <div className="module-card-footer"><span><Icon name="calendar" size={14} />{weekLabel(module.week)}</span><span><Icon name="clock" size={14} />{module.hours} {unitHours}</span><span className="module-arrow"><Icon name="arrow" size={17} /></span></div>
                  </a>
                })}
              </div>
            </section>
            <aside className="dashboard-aside">
              <section className="panel insight">
                <div className="insight-title"><span className="stat-icon"><Icon name="target" size={20} /></span><h2>{progressLabel}</h2></div>
                <strong className="progress-number">{percent}%</strong>
                <Progress done={progress.size} label={progressLabel} />
                <p>{doneLabel}</p>
                <a href="#checklist" className="text-link">{t('Открыть чек-лист', 'Open checklist', 'Otwórz listę zadań')}<Icon name="arrow" size={16} /></a>
              </section>
              <section className="panel insight study">
                <div className="insight-title"><span className="stat-icon"><Icon name="clock" size={20} /></span><h2>{t('Учебное время', 'Study time', 'Czas nauki')}</h2></div>
                {modules.map(module => <div className={`study-item ${module.color}`} key={module.id}>
                  <div><span>{translate(language, module.title)}</span><strong>{module.hours} {unitHours}</strong></div>
                  <progress value={module.hours} max={20} aria-label={translate(language, module.title)} aria-valuetext={`${module.hours} ${unitHours}`} />
                </div>)}
              </section>
            </aside>
          </div>
          <div className="course-notes">
            <section className="panel course-principle">
              <span className="stat-icon"><Icon name="flag" size={21} /></span>
              <div><h2>{t('Цель курса', 'Course goal', 'Cel kursu')}</h2><p>{t('Сначала докажи, что продукт нужен людям, а затем вкладывай время в разработку. За 10 недель собери факты, которые подскажут, стоит ли продолжать и за что готовы платить пользователи.', 'Validate demand before investing time in development. Over ten weeks, gather evidence to decide whether to continue and what users would pay for.', 'Najpierw potwierdź popyt, a potem zainwestuj czas w rozwój. W ciągu 10 tygodni zbierz dane, które pomogą zdecydować, czy kontynuować i za co użytkownicy zapłacą.')}</p></div>
            </section>
            <details className="panel course-details"><summary>{t('Методология и источники', 'Methodology and resources', 'Metodologia i źródła')}</summary>
              <p>{t('Y Combinator, Customer Development, Lean Startup и практика запуска Micro-SaaS.', 'Y Combinator, Customer Development, Lean Startup and hands-on Micro-SaaS launches.', 'Y Combinator, Customer Development, Lean Startup i praktyka uruchamiania Micro-SaaS.')}</p><Lesson id="sources" language={language} />
            </details>
            <details className="panel course-details"><summary>{t('Навыки и результаты курса', 'Skills and outcomes', 'Umiejętności i wyniki kursu')}</summary><Lesson id="outcomes" language={language} /></details>
          </div>
        </> : <>
          <header className="page-heading">
            <h1>{translate(language, page.title)}</h1>
            <p>{page.id === 'roadmap'
              ? t('План на 10 недель. Открой нужную неделю, чтобы перейти к модулю.', 'A ten-week plan. Open a week to go to its module.', 'Plan na 10 tygodni. Wybierz tydzień, aby przejść do modułu.')
              : page.id === 'checklist'
                ? t('Отмечай результаты по мере прохождения курса.', 'Check off milestones as you work through the course.', 'Zaznaczaj osiągnięte cele w miarę postępów.')
                : t('Термины, которые встретятся в курсе.', 'Terms you will encounter throughout the course.', 'Terminy, które pojawią się w trakcie kursu.')}</p>
          </header>
          {page.id === 'roadmap' && <ol className="roadmap">
            {weeks.map((week, index) => <li key={week.title}><a href={`#${modules[week.module].id}`} className="panel roadmap-item">
              <span className="week-number">{String(index + 1).padStart(2, '0')}</span><div><h2>{week.title}</h2><p>{translate(language, week.description)}</p></div><Icon name="arrow" size={19} />
            </a></li>)}
          </ol>}
          {page.id === 'checklist' && <>
            <div className="panel checklist-summary">
              <div><h2>{progressLabel}</h2><p>{doneLabel}</p></div>
              <strong>{percent}%</strong><Progress done={progress.size} label={progressLabel} />
              <button type="button" className="button primary" onClick={copyChecklist}><Icon name="copy" size={17} />{t('Скопировать чек-лист с прогрессом', 'Copy checklist with progress', 'Skopiuj listę z postępem')}</button>
              <span role="status">{copyState === 'copied' && t('Скопировано', 'Copied', 'Skopiowano')}</span>
              {copyState === 'fallback' && <label className="copy-fallback">{t('Выдели и скопируй текст', 'Select and copy the text', 'Zaznacz i skopiuj tekst')}<textarea readOnly rows={6} value={checklistText()} onFocus={event => event.target.select()} /></label>}
            </div>
            <div className="checklist-grid">{modules.map(module => <section className="panel module-tasks" key={module.id}>
              <h2><span className={`module-icon ${module.color}`}><Icon name={module.icon} size={21} /></span><a href={`#${module.id}`}>{translate(language, module.title)}</a></h2>{tasks(module)}
            </section>)}</div>
          </>}
          {page.id === 'glossary' && <section className="panel glossary">
            <label className="search"><Icon name="search" size={20} /><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('Поиск по терминам', 'Search terms', 'Szukaj terminów')} aria-label={t('Поиск по терминам', 'Search terms', 'Szukaj terminów')} /></label>
            <dl>{matchingTerms.map(([term, definition]) =>
              <div key={term}><dt>{term}</dt><dd>{translate(language, definition)}</dd></div>
            )}</dl>
            {matchingTerms.length === 0 && <p>{t('По этому запросу ничего не найдено.', 'No matching terms.', 'Brak pasujących terminów.')}</p>}
          </section>}
        </>}
      </main>
      <footer className="app-footer">AI Micro-SaaS <span>·</span> AI Job Search Assistant</footer>
    </div>
  </div>
}

export default App
