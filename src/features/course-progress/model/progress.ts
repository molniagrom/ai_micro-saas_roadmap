import { taskIds } from '@/entities/course'
import { translator, type Language } from '@/shared/i18n'

export type TaskActions = {
  progress: ReadonlySet<string>
  onToggleTask: (id: string) => void
}

export function progressPercent(done: number) {
  return Math.round(done / taskIds.length * 100)
}

export function describeProgress(done: number, language: Language) {
  const t = translator(language)
  return {
    percent: progressPercent(done),
    progressLabel: t('Прогресс обучения', 'Learning progress', 'Postęp nauki'),
    doneLabel: t(
      `Выполнено ${done} из ${taskIds.length} задач`,
      `${done} of ${taskIds.length} tasks completed`,
      `Ukończono ${done} z ${taskIds.length} zadań`,
    ),
  }
}
