import { taskId, type CourseModule } from '@/entities/course'
import { translate, type Language } from '@/shared/i18n'
import type { TaskActions } from '../model/progress'

type ModuleTasksProps = TaskActions & {
  module: CourseModule
  language: Language
}

export function ModuleTasks({ module, language, progress, onToggleTask }: ModuleTasksProps) {
  return <div className="task-list">
    {module.tasks.map((task, index) => {
      const id = taskId(module, index)
      const checked = progress.has(id)
      return <label className={checked ? 'checked' : undefined} key={id}>
        <input type="checkbox" checked={checked} onChange={() => onToggleTask(id)} />
        <span>{translate(language, task)}</span>
      </label>
    })}
  </div>
}
