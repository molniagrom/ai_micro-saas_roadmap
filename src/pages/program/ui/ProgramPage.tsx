import { modules, taskId } from '@/entities/course'
import { ProgressBar, describeProgress } from '@/features/course-progress'
import { translator, type Language } from '@/shared/i18n'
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
  const { percent, progressLabel, doneLabel } = describeProgress(progress.size, language)
  const nextModule = modules.find(module => module.tasks.some((_, index) => !progress.has(taskId(module, index))))

  return <>
    <CourseHero language={language} done={progress.size} nextModule={nextModule} />
    <div className="dashboard">
      <section aria-labelledby="program-heading">
        <div className="section-heading"><h2 id="program-heading">{title}</h2><p>{t('От регистрации психолога до просмотра Т‑0 клиентом', 'From psychologist registration to client access to T‑0', 'Od rejestracji psychologa po dostęp klienta do T‑0')}</p></div>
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
        <section className="panel insight">
          <div className="insight-title"><span className="stat-icon"><Icon name="map" size={20} /></span><h2>{t('Порядок работы', 'Course sequence', 'Kolejność pracy')}</h2></div>
          <p>{t('Начни с входа психолога. Затем собери шкалу Т‑0 и добавь доступ клиента по ссылке.', 'Start with psychologist sign-in, then build T‑0 and add client access by link.', 'Zacznij od logowania psychologa, następnie zbuduj T‑0 i dodaj dostęp klienta przez link.')}</p>
          <a href="#roadmap" className="text-link">{t('Открыть дорожную карту', 'Open the roadmap', 'Otwórz plan działania')}<Icon name="arrow" size={16} /></a>
        </section>
      </aside>
    </div>
    <CourseNotes language={language} />
  </>
}
