import { translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import { CourseMaterials } from '@/widgets/course-materials'

export function CourseNotes({ language }: { language: Language }) {
  const t = translator(language)

  return <div className="course-notes">
    <section className="panel course-principle">
      <span className="stat-icon"><Icon name="flag" size={21} /></span>
      <div><h2>{t('Цель курса', 'Course goal', 'Cel kursu')}</h2><p>{t('Сначала докажи, что продукт нужен людям, а затем вкладывай время в разработку. За 10 недель собери факты, которые подскажут, стоит ли продолжать и за что готовы платить пользователи.', 'Validate demand before investing time in development. Over ten weeks, gather evidence to decide whether to continue and what users would pay for.', 'Najpierw potwierdź popyt, a potem zainwestuj czas w rozwój. W ciągu 10 tygodni zbierz dane, które pomogą zdecydować, czy kontynuować i za co użytkownicy zapłacą.')}</p></div>
    </section>
    <details className="panel course-details"><summary>{t('Методология и источники', 'Methodology and resources', 'Metodologia i źródła')}</summary>
      <p>{t('Y Combinator, Customer Development, Lean Startup и практика запуска Micro-SaaS.', 'Y Combinator, Customer Development, Lean Startup and hands-on Micro-SaaS launches.', 'Y Combinator, Customer Development, Lean Startup i praktyka uruchamiania Micro-SaaS.')}</p><CourseMaterials id="sources" language={language} />
    </details>
    <details className="panel course-details"><summary>{t('Навыки и результаты курса', 'Skills and outcomes', 'Umiejętności i wyniki kursu')}</summary><CourseMaterials id="outcomes" language={language} /></details>
  </div>
}
