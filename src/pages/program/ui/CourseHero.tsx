import { modules, trainingProject, type CourseModule } from '@/entities/course'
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
        <h1>{t('От идеи до запуска', 'From idea to launch', 'Od pomysłu do premiery')}<br /><em>{t('Шкала Т‑0', 'T‑0 worksheet', 'Arkusz T‑0')}</em></h1>
        <p>{t('Сделай в ' + trainingProject + ' первый сценарий: вход психолога, шкала Т‑0 и просмотр клиента по ссылке.', 'Build one workflow in ' + trainingProject + ': psychologist sign-in, T‑0 scores and chart, and client access via link.', 'Zbuduj jeden scenariusz w ' + trainingProject + ': logowanie psychologa, wyniki T‑0, wykres i dostęp klienta przez link.')}</p>
        <a className="button primary hero-button" href={nextModule ? `#${nextModule.id}` : '#checklist'}>
          {done === 0 ? t('Начать обучение', 'Start learning', 'Rozpocznij naukę') : nextModule ? t('Продолжить обучение', 'Continue learning', 'Kontynuuj naukę') : t('Проверить результаты', 'Review results', 'Sprawdź wyniki')}<Icon name="arrow" size={18} />
        </a>
      </div>
    </section>
    <div className="stats">
      {[
        ['calendar', String(modules.length), t('Этапов курса', 'Course stages', 'Etapy kursu')],
        ['clock', '3', t('Экрана MVP', 'MVP screens', 'Ekrany MVP')],
        ['layers', '2', t('Участника сценария', 'Workflow participants', 'Uczestnicy scenariusza')],
        ['gift', '0 €', t('Стоимость курса', 'Course price', 'Cena kursu')],
      ].map(([icon, value, label]) => <div className={icon === 'gift' ? 'stat panel stat-price' : 'stat panel'} key={icon}>
        <span className="stat-icon"><Icon name={icon} size={21} /></span>
        <div><strong>{value}</strong><span>{label}</span></div>
      </div>)}
    </div>
  </>
}
