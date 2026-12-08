import { useState } from 'react'
import { taskIds } from '@/entities/course'

const progressKey = 'micro-saas-course.t0-progress'

function readProgress() {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(progressKey) ?? '[]')
    return new Set(taskIds.filter(id => Array.isArray(saved) && saved.includes(id)))
  } catch {
    return new Set<string>()
  }
}

export function useCourseProgress() {
  const [progress, setProgress] = useState(readProgress)
  const [saveFailed, setSaveFailed] = useState(false)

  function onToggleTask(id: string) {
    const next = new Set(progress)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setProgress(next)

    try {
      localStorage.setItem(progressKey, JSON.stringify([...next]))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }

  return { progress, saveFailed, onToggleTask }
}
