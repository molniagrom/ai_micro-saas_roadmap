import { taskIds } from '@/entities/course'
import { progressPercent } from '../model/progress'

export function ProgressBar({ done, label }: { done: number; label: string }) {
  return <progress className="progress" max={taskIds.length} value={done} aria-label={label}
    aria-valuetext={`${progressPercent(done)}%`} />
}
