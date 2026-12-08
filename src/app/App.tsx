import { useState } from 'react'
import { ProgressSaveNotice, useChecklistCopy, useCourseProgress } from '@/features/course-progress'
import { ChecklistPage } from '@/pages/checklist'
import { GlossaryPage } from '@/pages/glossary'
import { LessonPage } from '@/pages/lesson'
import { ProgramPage } from '@/pages/program'
import { RoadmapPage } from '@/pages/roadmap'
import { CourseShell } from '@/widgets/course-shell'
import { useCourseRoute } from './model/useCourseRoute'
import { useInterfacePreferences } from './model/useInterfacePreferences'

export default function App() {
  const preferences = useInterfacePreferences()
  const { language } = preferences
  const { currentModule, sectionId, title, navigation } = useCourseRoute(language)
  const { progress, onToggleTask, saveFailed } = useCourseProgress()
  const clipboard = useChecklistCopy(progress, language)
  const [query, setQuery] = useState('')

  function renderPage() {
    if (currentModule) {
      return <LessonPage module={currentModule} language={language} progress={progress} onToggleTask={onToggleTask} />
    }

    switch (sectionId) {
      case 'roadmap':
        return <RoadmapPage title={title} language={language} />
      case 'checklist':
        return <ChecklistPage title={title} language={language} progress={progress} onToggleTask={onToggleTask} clipboard={clipboard} />
      case 'glossary':
        return <GlossaryPage title={title} language={language} query={query} onQueryChange={setQuery} />
      default:
        return <ProgramPage title={title} language={language} progress={progress} />
    }
  }

  return <CourseShell {...preferences} title={title} navigation={navigation} activeNav={sectionId} done={progress.size}>
    {saveFailed && <ProgressSaveNotice language={language} />}
    {renderPage()}
  </CourseShell>
}
