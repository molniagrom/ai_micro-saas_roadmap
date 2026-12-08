import { glossary } from '@/entities/course'
import { translate, translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import { PageHeading } from '@/shared/ui/PageHeading'

type GlossaryPageProps = {
  title: string
  language: Language
  query: string
  onQueryChange: (query: string) => void
}

export function GlossaryPage({ title, language, query, onQueryChange }: GlossaryPageProps) {
  const t = translator(language)
  const searchText = query.trim().toLocaleLowerCase(language)
  const matchingTerms = glossary.filter(([term, definition]) =>
    (term + ' ' + translate(language, definition)).toLocaleLowerCase(language).includes(searchText))

  return <>
    <PageHeading title={title} description={t('Термины, которые встретятся в курсе.', 'Terms you will encounter throughout the course.', 'Terminy, które pojawią się w trakcie kursu.')} />
    <section className="panel glossary">
   <label className="search"><Icon name="search" size={20} /><input type="search" value={query} onChange={event => onQueryChange(event.target.value)} placeholder={t('Поиск по терминам', 'Search terms', 'Szukaj terminów')} aria-label={t('Поиск по терминам', 'Search terms', 'Szukaj terminów')} /></label>
   <dl>{matchingTerms.map(([term, definition]) =>
     <div key={term}><dt>{term}</dt><dd>{translate(language, definition)}</dd></div>
   )}</dl>
   {matchingTerms.length === 0 && <p>{t('По этому запросу ничего не найдено.', 'No matching terms.', 'Brak pasujących terminów.')}</p>}
    </section>
  </>
}
