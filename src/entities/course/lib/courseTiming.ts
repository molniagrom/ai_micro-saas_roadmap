import { translator, type Language } from '@/shared/i18n'

export function courseTiming(language: Language) {
  const t = translator(language)
  const unitHours = t('ч', 'h', 'godz.')

  function weekLabel(week: string) {
    return week.includes('–')
      ? t('Недели ' + week, 'Weeks ' + week, 'Tygodnie ' + week)
      : t('Неделя ' + week, 'Week ' + week, 'Tydzień ' + week)
  }

  return { unitHours, weekLabel }
}
