import { courseTiming, modules, taskId } from '@/entities/course'
import { ProgressBar, describeProgress } from '@/features/course-progress'
import { translate, translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import { CourseHero } from './CourseHero'
import { CourseNotes } from './CourseNotes'
import { ModuleCard } from './ModuleCard'

type ProgramPageProps = {
  title: string
  language: Language
  progress: ReadonlySet<string>
}

export function ProgramPage({ title, language, progress }: ProgramPageProps) {
  const t = translator(language)
  const { unitHours } = courseTiming(language)
  const { percent, progressLabel, doneLabel } = describeProgress(progress.size, language)
  const nextModule = modules.find(module => module.tasks.some((_, index) => !progress.has(taskId(module, index))))

  return <>
    <CourseHero language={language} done={progress.size} nextModule={nextModule} />
    <div className="dashboard">
      <section aria-labelledby="program-heading">
        <div className="section-heading"><h2 id="program-heading">{title}</h2><p>{t('6 модулей от проверки идеи до первых клиентов', '6 modules from idea validation to your first customers', '6 modułów od weryfikacji pomysłu do pierwszych klientów')}</p></div>
        <div className="module-grid">
          {modules.map((module, index) => {
            const complete = module.tasks.every((_, i) => progress.has(taskId(module, i)))
            return <ModuleCard key={module.id} module={module} index={index} complete={complete} language={language} />
          })}
        </div>
      </section>
      <aside className="dashboard-aside">
        <section className="panel insight">
          <div className="insight-title"><span className="stat-icon"><Icon name="target" size={20} /></span><h2>{progressLabel}</h2></div>
          <strong className="progress-number">{percent}%</strong>
          <ProgressBar done={progress.size} label={progressLabel} />
          <p>{doneLabel}</p>
          <a href="#checklist" className="text-link">{t('Открыть чек-лист', 'Open checklist', 'Otwórz listę zadań')}<Icon name="arrow" size={16} /></a>
        </section>
        <section className="panel insight study">
          <div className="insight-title"><span className="stat-icon"><Icon name="clock" size={20} /></span><h2>{t('Учебное время', 'Study time', 'Czas nauki')}</h2></div>
          {modules.map(module => <div className="study-item" key={module.id}>
            <div><span>{translate(language, module.title)}</span><strong>{module.hours} {unitHours}</strong></div>
            <progress value={module.hours} max={20} aria-label={translate(language, module.title)} aria-valuetext={`${module.hours} ${unitHours}`} />
          </div>)}
        </section>
      </aside>
    </div>
    <CourseNotes language={language} />
  </>
}
