import { courseTiming, type CourseModule } from '@/entities/course'
import { translate, translator, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'

type ModuleCardProps = {
  module: CourseModule
  index: number
  complete: boolean
  language: Language
}

export function ModuleCard({ module, index, complete, language }: ModuleCardProps) {
  const t = translator(language)
  const { unitHours, weekLabel } = courseTiming(language)
  const moduleLabel = `${t('Модуль', 'Module', 'Moduł')} ${String(index + 1).padStart(2, '0')}`

  return <a className="module-card panel" href={`#${module.id}`}>
    <div className="module-card-top">
      <span className="module-icon"><Icon name={module.icon} size={22} /></span>
      <span className={complete ? 'module-number complete' : 'module-number'}>
        {complete ? <><Icon name="check" size={13} />{t('Готово', 'Complete', 'Ukończono')}</> : moduleLabel}
      </span>
    </div>
    <h3>{translate(language, module.title)}</h3>
    <p>{translate(language, module.goal)}</p>
    <div className="module-card-footer">
      <span><Icon name="calendar" size={14} />{weekLabel(module.week)}</span>
      <span><Icon name="clock" size={14} />{module.hours} {unitHours}</span>
      <span className="module-arrow"><Icon name="arrow" size={17} /></span>
    </div>
  </a>
}
