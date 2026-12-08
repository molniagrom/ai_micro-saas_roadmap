import { useState } from 'react'
import { modules, taskId, trainingProject } from '@/entities/course'
import { translate, type Language } from '@/shared/i18n'
import { describeProgress } from './progress'

type CopyResult = {
  status: 'copied' | 'fallback'
  progress: ReadonlySet<string>
}

export type ChecklistCopy = {
  status: 'idle' | CopyResult['status']
  text: string
  copy: () => Promise<void>
}

function formatChecklist(progress: ReadonlySet<string>, language: Language) {
  const { percent, progressLabel, doneLabel } = describeProgress(progress.size, language)
  return [
    `${trainingProject} — ${progressLabel}: ${percent}%`,
    doneLabel,
    ...modules.map(module => [
      translate(language, module.title),
      ...module.tasks.map((task, index) => `- [${progress.has(taskId(module, index)) ? 'x' : ' '}] ${translate(language, task)}`),
    ].join('\n')),
  ].join('\n\n')
}

export function useChecklistCopy(progress: ReadonlySet<string>, language: Language): ChecklistCopy {
  const [result, setResult] = useState<CopyResult>()
  const status = result?.progress === progress ? result.status : 'idle'

  async function copy() {
    try {
      await navigator.clipboard.writeText(formatChecklist(progress, language))
      setResult({ status: 'copied', progress })
    } catch {
      setResult({ status: 'fallback', progress })
    }
  }

  return { status, text: status === 'fallback' ? formatChecklist(progress, language) : '', copy }
}
