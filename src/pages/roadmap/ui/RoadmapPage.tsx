import { modules, weeks } from '@/entities/course'
import { translate, translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import { PageHeading } from '@/shared/ui/PageHeading'

export function RoadmapPage({ title, language }: { title: string; language: Language }) {
  const t = translator(language)

  return <>
    <PageHeading title={title} description={t('План на 10 недель. Открой нужную неделю, чтобы перейти к модулю.', 'A ten-week plan. Open a week to go to its module.', 'Plan na 10 tygodni. Wybierz tydzień, aby przejść do modułu.')} />
    <ol className="roadmap">
    {weeks.map((week, index) => <li key={week.title}><a href={`#${modules[week.module].id}`} className="panel roadmap-item">
      <span className="week-number">{String(index + 1).padStart(2, '0')}</span><div><h2>{week.title}</h2><p>{translate(language, week.description)}</p></div><Icon name="arrow" size={19} />
    </a></li>)}
    </ol>
  </>
}
