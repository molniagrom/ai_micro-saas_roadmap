import { translator, type Language } from '@/shared/i18n'

export function ProgressSaveNotice({ language }: { language: Language }) {
  const t = translator(language)
  return <p role="alert" className="notice">{t(
    'Браузер не сохранил прогресс. Отметки действуют до закрытия страницы.',
    'The browser could not save progress. Your selections are available until you close the page.',
    'Przeglądarka nie zapisała postępu. Zaznaczenia są dostępne do zamknięcia strony.',
  )}</p>
}
