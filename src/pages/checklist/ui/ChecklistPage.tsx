import { modules } from '@/entities/course'
import { describeProgress, ModuleTasks, ProgressBar, type ChecklistCopy, type TaskActions } from '@/features/course-progress'
import { translate, translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import { PageHeading } from '@/shared/ui/PageHeading'

type ChecklistPageProps = TaskActions & {
  title: string
  language: Language
  clipboard: ChecklistCopy
}

export function ChecklistPage({ title, language, clipboard, progress, onToggleTask }: ChecklistPageProps) {
  const t = translator(language)
  const { percent, progressLabel, doneLabel } = describeProgress(progress.size, language)

  return <>
    <PageHeading title={title} description={t('Отмечай результаты по мере прохождения курса.', 'Check off milestones as you work through the course.', 'Zaznaczaj osiągnięte cele w miarę postępów.')} />
    <div className="panel checklist-summary">
      <div><h2>{progressLabel}</h2><p>{doneLabel}</p></div>
      <strong>{percent}%</strong>
      <ProgressBar done={progress.size} label={progressLabel} />
      <button type="button" className="button primary" onClick={clipboard.copy}>
        <Icon name="copy" size={17} />
        {t('Скопировать чек-лист с прогрессом', 'Copy checklist with progress', 'Skopiuj listę z postępem')}
      </button>
      <span role="status">{clipboard.status === 'copied' && t('Скопировано', 'Copied', 'Skopiowano')}</span>
      {clipboard.status === 'fallback' && <label className="copy-fallback">
        {t('Выдели и скопируй текст', 'Select and copy the text', 'Zaznacz i skopiuj tekst')}
        <textarea readOnly rows={6} value={clipboard.text} onFocus={event => event.target.select()} />
      </label>}
    </div>
    <div className="checklist-grid">
      {modules.map(module => <section className="panel module-tasks" key={module.id}>
        <h2>
          <span className="module-icon"><Icon name={module.icon} size={21} /></span>
          <a href={`#${module.id}`}>{translate(language, module.title)}</a>
        </h2>
        <ModuleTasks module={module} language={language} progress={progress} onToggleTask={onToggleTask} />
      </section>)}
    </div>
  </>
}
