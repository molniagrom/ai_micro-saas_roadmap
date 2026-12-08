import { courseTiming, modules, type CourseModule } from '@/entities/course'
import { ModuleTasks, type TaskActions } from '@/features/course-progress'
import { translate, translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import { CourseMaterials } from '@/widgets/course-materials'

type LessonPageProps = TaskActions & {
  module: CourseModule
  language: Language
}

export function LessonPage({ module, language, progress, onToggleTask }: LessonPageProps) {
  const t = translator(language)
  const { unitHours, weekLabel } = courseTiming(language)
  const moduleIndex = modules.indexOf(module)
  const previousModule = modules[moduleIndex - 1]
  const nextModule = modules[moduleIndex + 1]

  return <div className="reading-layout">
  <a href="#program" className="text-link"><Icon name="back" size={17} />{t('К программе', 'Back to the program', 'Wróć do programu')}</a>
  <header className="page-heading">
    <p className="module-meta">{t('Модуль', 'Module', 'Moduł')} {String(moduleIndex + 1).padStart(2, '0')} <span>·</span> {weekLabel(module.week)} <span>·</span> {module.hours} {unitHours}</p>
    <h1>{translate(language, module.title)}</h1>
    <p>{translate(language, module.goal)}</p>
    <p className="theory">{t('Теория', 'Theory', 'Teoria')} {module.theory} {unitHours} · {t('Практика', 'Practice', 'Praktyka')} {module.hours - module.theory} {unitHours}</p>
  </header>
  <CourseMaterials key={module.id} id={module.id} language={language} module />
  <section className="panel module-tasks">
    <h2>{t('Чек-лист модуля', 'Module checklist', 'Lista zadań modułu')}</h2>
    <ModuleTasks module={module} language={language} progress={progress} onToggleTask={onToggleTask} />
  </section>
  <div className="lesson-footer">
    {previousModule && <a className="button secondary" href={`#${previousModule.id}`}><Icon name="back" size={17} />{t('Предыдущий модуль', 'Previous module', 'Poprzedni moduł')}</a>}
    <a className="button primary" href={nextModule ? `#${nextModule.id}` : '#checklist'}>{nextModule ? t('Следующий модуль', 'Next module', 'Następny moduł') : t('Общий чек-лист', 'Course checklist', 'Lista zadań kursu')}<Icon name="arrow" size={17} /></a>
  </div>
  </div>
}
