import { useState } from 'react'
import { translate, type Language } from '@/shared/i18n'

export type Exercise = 'score' | 'validation' | 'funnel' | 'retention' | 'economics'

export function Calculator({ exercise, language }: { exercise: Exercise; language: Language }) {
  const t = (ru: string, en: string, pl: string) => translate(language, [ru, en, pl])
  const defaults = {
    score: [0, 0, 0, 0, 0], validation: [100, 10, 5, 2],
    funnel: [100, 25, 15, 6, 2], retention: [15, 6], economics: [7, 20, 40, 0.01, 0],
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
  const aiCost = value(1) * value(2) * value(3)
  const visitors = t('Посетители', 'Visitors', 'Odwiedzający')
  const paid = t('Оплатили доступ', 'Paid for access', 'Zapłacili za dostęp')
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
    validation: [visitors, t('Заявки', 'Signups', 'Zgłoszenia'), t('Тестировщики', 'Testers', 'Testerzy'), paid],
    funnel: [visitors, t('Начали пользоваться сервисом', 'Started using the service', 'Zaczęli korzystać z usługi'), t('Получили первый анализ', 'Received their first analysis', 'Otrzymali pierwszą analizę'), t('Вернулись на следующей неделе', 'Returned the following week', 'Wrócili w kolejnym tygodniu'), paid],
    retention: [
      t('Получили первый результат на первой неделе', 'Received their first result in week one', 'Otrzymali pierwszy wynik w pierwszym tygodniu'),
      t('Из них выполнили новый анализ на второй неделе', 'Of those, ran another analysis in week two', 'Spośród nich wykonali kolejną analizę w drugim tygodniu'),
    ],
    economics: [
      t('Цена подписки в месяц, €', 'Monthly subscription price, €', 'Miesięczna cena subskrypcji, €'),
      t('Платящие пользователи', 'Paying users', 'Płacący użytkownicy'),
      t('Анализов на пользователя в месяц', 'Monthly analyses per user', 'Analizy na użytkownika miesięcznie'),
      t('Цена AI-анализа, €', 'Cost per AI analysis, €', 'Koszt analizy AI, €'),
      t('Другие расходы в месяц, €', 'Other monthly expenses, €', 'Inne koszty miesięczne, €'),
    ],
  }
  const results = {
    score: [[t('Суммарная оценка', 'Total score', 'Łączna ocena'), `${total} / 25`]],
    validation: [
      [t('Посетитель → заявка', 'Visitor → signup', 'Wizyta → zgłoszenie'), ratio(0, 1)],
      [t('Заявка → тест', 'Signup → test', 'Zgłoszenie → test'), ratio(1, 2)],
      [t('Тест → оплата', 'Test → payment', 'Test → płatność'), ratio(2, 3)],
      [t('Общая конверсия', 'Overall conversion', 'Łączna konwersja'), ratio(0, 3)],
    ],
    funnel: [],
    retention: [[t('Удержание за неделю', 'Weekly retention', 'Retencja tygodniowa'), ratio(0, 1)]],
    economics: [
      [t('Месячная выручка', 'Monthly revenue', 'Miesięczny przychód'), money(revenue)],
      [t('Расходы на AI', 'AI costs', 'Koszty AI'), money(aiCost)],
      [t('Остаток до налогов, комиссий и оплаты труда', 'Balance before taxes, fees and labor', 'Saldo przed podatkami, opłatami i kosztami pracy'), money(revenue - aiCost - value(4))],
    ],
  }
  const notes = {
    score: values.includes(0)
      ? t('Для полной оценки пока недостаточно данных. 0 означает, что данных нет. 1 — слабый показатель, 5 — сильный.', 'Some evidence is missing. 0 means no data, 1 is weak and 5 is strong.', 'Brakuje danych do pełnej oceny. 0 oznacza brak danych, 1 to wynik słaby, a 5 mocny.')
      : t('Сравни гипотезы и проверь оценки на интервью. Это учебная методика.', 'Compare hypotheses and verify the ratings in interviews. This is a learning exercise.', 'Porównaj hipotezy i zweryfikuj oceny w wywiadach. To ćwiczenie edukacyjne.'),
    validation: t('Замени демонстрационные значения своими. Доля рассчитывается для ненулевого предыдущего этапа.', 'Replace the sample values with your own. Ratios require a positive count in the preceding stage.', 'Zastąp przykładowe wartości własnymi. Obliczenie wymaga dodatniej liczby na poprzednim etapie.'),
    funnel: t('Демонстрационные показатели', 'Sample figures', 'Dane przykładowe'),
    retention: t('Считай одну и ту же группу и учитывай только пользователей, выполнивших новый анализ.', 'Follow the same cohort and count only users who run another analysis.', 'Śledź tę samą grupę i licz tylko użytkowników, którzy wykonali kolejną analizę.'),
    economics: t('Значения условные. Измерь расход токенов выбранной модели, чтобы рассчитать реальную себестоимость.', 'Figures are illustrative. Measure token usage for your model to estimate actual costs.', 'Wartości są przykładowe. Zmierz zużycie tokenów wybranego modelu, aby oszacować rzeczywiste koszty.'),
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
            const step = exercise === 'economics' && [0, 3, 4].includes(index) ? 'any' : 1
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
