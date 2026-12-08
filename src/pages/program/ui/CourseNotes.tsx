import { translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import { CourseMaterials } from '@/widgets/course-materials'

export function CourseNotes({ language }: { language: Language }) {
  const t = translator(language)

  return <div className="course-notes">
    <section className="panel course-principle">
      <span className="stat-icon"><Icon name="flag" size={21} /></span>
      <div><h2>{t('Цель курса', 'Course goal', 'Cel kursu')}</h2><p>{t('Перенеси шкалу Т‑0 из PDF в браузер. Психолог вводит баллы, видит динамику и решает, какие записи показать клиенту.', 'Bring the T‑0 worksheet into the browser so psychologists can record scores, view changes over time, and choose which entries to share.', 'Przenieś arkusz T‑0 do przeglądarki, aby psycholog mógł zapisać wyniki, zobaczyć dynamikę i wybrać wpisy do udostępnienia.')}</p></div>
    </section>
    <details className="panel course-details"><summary>{t('Методология и источники', 'Methodology and resources', 'Metodologia i źródła')}</summary>
      <p>{t('Бланк Т‑0, уточнения психолога и дизайн-система Golden Orbit.', 'The T‑0 worksheet, practitioner feedback, and the Golden Orbit design system.', 'Arkusz T‑0, ustalenia z psychologiem i system projektowy Golden Orbit.')}</p><CourseMaterials id="sources" language={language} />
    </details>
    <details className="panel course-details"><summary>{t('Навыки и результаты курса', 'Skills and outcomes', 'Umiejętności i wyniki kursu')}</summary><CourseMaterials id="outcomes" language={language} /></details>
  </div>
}
