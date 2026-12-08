import type { CourseModule } from '@/entities/course'
import { translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'
import { Orbit } from './Orbit'

type CourseHeroProps = {
  language: Language
  done: number
  nextModule: CourseModule | undefined
}

export function CourseHero({ language, done, nextModule }: CourseHeroProps) {
  const t = translator(language)

  return <>
    <section className="hero">
      <Orbit />
      <div className="hero-copy">
        <div className="hero-tag"><Icon name="sparkle" size={15} />{t('Бесплатный практический курс', 'Free practical course', 'Bezpłatny kurs praktyczny')}</div>
        <h1>{t('От идеи до запуска', 'From idea to launch', 'Od pomysłu do premiery')}<br /><em>AI Micro-SaaS</em></h1>
        <p>{t('Проверь спрос, создай MVP и привлеки первых пользователей на примере AI Job Search Assistant.', 'Validate demand, build an MVP and find your first users with AI Job Search Assistant as the course project.', 'Sprawdź popyt, zbuduj MVP i pozyskaj pierwszych użytkowników na przykładzie AI Job Search Assistant.')}</p>
        <a className="button primary hero-button" href={nextModule ? `#${nextModule.id}` : '#checklist'}>
          {done === 0 ? t('Начать обучение', 'Start learning', 'Rozpocznij naukę') : nextModule ? t('Продолжить обучение', 'Continue learning', 'Kontynuuj naukę') : t('Проверить результаты', 'Review results', 'Sprawdź wyniki')}<Icon name="arrow" size={18} />
        </a>
      </div>
    </section>
    <div className="stats">
      {[
        ['calendar', t('10 недель', '10 weeks', '10 tygodni'), t('Продолжительность', 'Duration', 'Czas trwania')],
        ['clock', t('6–8 часов', '6–8 hours', '6–8 godzin'), t('Нагрузка в неделю', 'Per week', 'Tygodniowo')],
        ['layers', t('60–80 часов', '60–80 hours', '60–80 godzin'), t('Общий объём', 'Total study time', 'Łączny czas nauki')],
        ['gift', '0 €', t('Стоимость курса', 'Course price', 'Cena kursu')],
      ].map(([icon, value, label]) => <div className={icon === 'gift' ? 'stat panel stat-price' : 'stat panel'} key={icon}>
        <span className="stat-icon"><Icon name={icon} size={21} /></span>
        <div><strong>{value}</strong><span>{label}</span></div>
      </div>)}
    </div>
  </>
}
