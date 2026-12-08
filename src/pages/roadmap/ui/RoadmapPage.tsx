import { modules } from '@/entities/course'
import { translate, translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import { PageHeading } from '@/shared/ui/PageHeading'

export function RoadmapPage({ title, language }: { title: string; language: Language }) {
  const t = translator(language)

  return <>
    <PageHeading title={title} description={t('Проходи этапы по порядку. В каждом уроке есть шаги, результат и критерии готовности.', 'Follow the stages in order. Each lesson includes steps, a deliverable, and completion criteria.', 'Realizuj etapy po kolei. Każda lekcja obejmuje kroki, wynik i kryteria ukończenia.')} />
    <ol className="roadmap">
    {modules.map((module, index) => <li key={module.id}><a href={`#${module.id}`} className="panel roadmap-item">
      <span className="week-number">{String(index + 1).padStart(2, '0')}</span><div><h2>{translate(language, module.title)}</h2><p>{translate(language, module.goal)}</p></div><Icon name="arrow" size={19} />
    </a></li>)}
    </ol>
  </>
}
