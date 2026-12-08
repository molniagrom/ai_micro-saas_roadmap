import { useState } from 'react'
import { translate, type Language } from '@/shared/i18n'

export type Exercise = 'score' | 'validation' | 'funnel' | 'retention' | 'economics'

export function Calculator({ exercise, language }: { exercise: Exercise; language: Language }) {
  const t = (ru: string, en: string, pl: string) => translate(language, [ru, en, pl])
  const defaults = {
    score: [0, 0, 0, 0, 0], validation: [0, 0, 0, 0],
    funnel: [20, 14, 12, 8, 6], retention: [15, 6], economics: [0, 0, 0, 0],
  }
  const [values, setValues] = useState<number[]>(defaults[exercise])
  const number = (value: number, digits = 0) => new Intl.NumberFormat(language, {
    maximumFractionDigits: digits, minimumFractionDigits: digits,
  }).format(value)
  const value = (index: number) => values[index]
  const ratio = (from: number, to: number) => value(from) > 0 && value(to) <= value(from)
    ? `${number(100 * value(to) / value(from), 1)}%` : '—'
  const money = (amount: number, digits = 2) => `€${number(amount, digits)}`
  const total = values.reduce((sum, current) => sum + current, 0)
  const revenue = value(0) * value(1)
  const variableCost = value(1) * value(2)
  const titles = {
    score: t('Оценка гипотезы', 'Hypothesis score', 'Ocena hipotezy'),
    validation: t('Калькулятор валидации', 'Validation calculator', 'Kalkulator walidacji'),
    funnel: t('Пример пользовательской воронки', 'Example user funnel', 'Przykładowy lejek użytkowników'),
    retention: t('Калькулятор Weekly Retention', 'Weekly retention calculator', 'Kalkulator tygodniowej retencji'),
    economics: t('Экономика Micro-SaaS', 'Micro-SaaS economics', 'Ekonomika Micro-SaaS'),
  }
  const labels = {
    score: [
      t('Частота возникновения проблемы', 'Problem frequency', 'Częstotliwość problemu'),
      t('Серьёзность проблемы', 'Problem severity', 'Waga problemu'),
      t('Неудовлетворённость текущими решениями', 'Dissatisfaction with existing solutions', 'Niezadowolenie z obecnych rozwiązań'),
      t('Доступность целевой аудитории', 'Access to the target audience', 'Dostępność odbiorców'),
      t('Доказательства готовности платить', 'Evidence of willingness to pay', 'Dowody gotowości do zapłaty'),
    ],
    validation: [t('Приглашённые психологи', 'Invited psychologists', 'Zaproszeni psychologowie'), t('Согласились на показ', 'Agreed to a demo', 'Zgodzili się na demo'), t('Начали демо-сценарий', 'Started the demo workflow', 'Rozpoczęli scenariusz demo'), t('Завершили демо-сценарий', 'Completed the demo workflow', 'Ukończyli scenariusz demo')],
    funnel: [t('Приглашения клиентов', 'Client invitations', 'Zaproszenia klientów'), t('Активированные приглашения', 'Activated invitations', 'Aktywowane zaproszenia'), t('Получили задание', 'Received an assignment', 'Otrzymali zadanie'), t('Отправили ответ', 'Submitted an answer', 'Wysłali odpowiedź'), t('Ответы проверены', 'Answers reviewed', 'Sprawdzone odpowiedzi')],
    retention: [
      t('Психологи, назначившие упражнение на первой неделе', 'Psychologists who assigned an exercise in week one', 'Psychologowie, którzy przypisali ćwiczenie w pierwszym tygodniu'),
      t('Из них назначили упражнение и на второй неделе', 'Of those, assigned an exercise again in week two', 'Spośród nich przypisali ćwiczenie też w drugim tygodniu'),
    ],
    economics: [
      t('Цена подписки в месяц, €', 'Monthly subscription price, €', 'Miesięczna cena subskrypcji, €'),
      t('Психологи с подпиской', 'Psychologists with a subscription', 'Psychologowie z subskrypcją'),
      t('Переменные расходы на специалиста в месяц, €', 'Monthly variable cost per practitioner, €', 'Miesięczny koszt zmienny na specjalistę, €'),
      t('Постоянные расходы в месяц, €', 'Monthly fixed costs, €', 'Miesięczne koszty stałe, €'),
    ],
  }
  const results = {
    score: [[t('Суммарная оценка', 'Total score', 'Łączna ocena'), `${total} / 25`]],
    validation: [
      [t('Приглашение → согласие', 'Invitation → agreement', 'Zaproszenie → zgoda'), ratio(0, 1)],
      [t('Согласие → начало демо', 'Agreement → demo start', 'Zgoda → rozpoczęcie demo'), ratio(1, 2)],
      [t('Начало → завершение демо', 'Demo start → completion', 'Rozpoczęcie → ukończenie demo'), ratio(2, 3)],
      [t('Завершили демо из приглашённых', 'Completed among invitees', 'Ukończyli wśród zaproszonych'), values.every((count, index) => index === 0 || count <= value(index - 1)) ? ratio(0, 3) : '—'],
    ],
    funnel: [],
    retention: [[t('Удержание за неделю', 'Weekly retention', 'Retencja tygodniowa'), ratio(0, 1)]],
    economics: [
      [t('Месячная выручка', 'Monthly revenue', 'Miesięczny przychód'), money(revenue)],
      [t('Переменные расходы', 'Variable costs', 'Koszty zmienne'), money(variableCost)],
      [t('Остаток до налогов, комиссий и оплаты труда', 'Balance before taxes, fees and labor', 'Saldo przed podatkami, opłatami i kosztami pracy'), money(revenue - variableCost - value(3))],
    ],
  }
  const notes = {
    score: values.includes(0)
      ? t('Для полной оценки пока недостаточно данных. 0 означает, что данных нет. 1 — слабый показатель, 5 — сильный.', 'Some evidence is missing. 0 means no data, 1 is weak and 5 is strong.', 'Brakuje danych do pełnej oceny. 0 oznacza brak danych, 1 to wynik słaby, a 5 mocny.')
      : t('Сравни гипотезы и проверь оценки на интервью. Это учебная методика.', 'Compare hypotheses and verify the ratings in interviews. This is a learning exercise.', 'Porównaj hipotezy i zweryfikuj oceny w wywiadach. To ćwiczenie edukacyjne.'),
    validation: t('Замени демонстрационные значения своими. Доля рассчитывается для ненулевого предыдущего этапа.', 'Replace the sample values with your own. Ratios require a positive count in the preceding stage.', 'Zastąp przykładowe wartości własnymi. Obliczenie wymaga dodatniej liczby na poprzednim etapie.'),
    funnel: t('Демонстрационные показатели', 'Sample figures', 'Dane przykładowe'),
    retention: t('Считай одну и ту же группу психологов на обеих неделях.', 'Follow the same group of psychologists in both weeks.', 'Obserwuj tę samą grupę psychologów w obu tygodniach.'),
    economics: t('Подставь условные расходы на хостинг, письма и поддержку. Расчёт помогает сравнить варианты подписки.', 'Enter illustrative hosting, email and support costs to compare subscription scenarios.', 'Podaj przykładowe koszty hostingu, poczty i wsparcia, by porównać modele subskrypcji.'),
  }

  return <section className="exercise">
    <h3>{titles[exercise]}</h3>
    {exercise === 'funnel' ? (
      <ol className="funnel">
        {labels.funnel.map((label, index) => <li key={label}>
          <div><span>{label}</span><strong>{values[index]}</strong></div>
          <progress value={values[index]} max={values[0]} aria-label={label} />
        </li>)}
      </ol>
    ) : (
      <>
        <div className={`exercise-fields ${exercise === 'score' ? 'score-fields' : ''}`}>
          {labels[exercise].map((label, index) => {
            const score = exercise === 'score'
            const step = exercise === 'economics' && index !== 1 ? 'any' : 1
            return <label key={index}>
              <span>{label}</span>
              {score && <strong>{values[index]}/5</strong>}
              <input type={score ? 'range' : 'number'} min={0} max={score ? 5 : 1_000_000_000}
                step={step} value={values[index]} onChange={event => {
                  const next = Math.min(score ? 5 : 1_000_000_000, Math.max(0, event.target.valueAsNumber || 0))
                  setValues(current => current.map((previous, field) => field === index ? (step === 1 ? Math.floor(next) : next) : previous))
                }} />
            </label>
          })}
        </div>
        <dl className="exercise-results" aria-live="polite">
          {results[exercise].map(([label, result]) => <div key={label}><dt>{label}</dt><dd>{result}</dd></div>)}
        </dl>
      </>
    )}
    <p>{notes[exercise]}</p>
  </section>
}
