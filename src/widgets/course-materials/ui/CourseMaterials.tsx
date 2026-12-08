import { Fragment, useState, type ReactNode } from 'react'
import { Calculator, type Exercise } from './Calculators'
import { translate, type Language } from '@/shared/i18n'
import { Icon } from '@/shared/ui/Icon'

const lessons = import.meta.glob<string>('../content/*.md', { query: '?raw', import: 'default', eager: true })
const exercises = new Set<string>(['score', 'validation', 'funnel', 'retention', 'economics'])

function inline(text: string): ReactNode[] {
  const tokens = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g
  const result: ReactNode[] = []
  let offset = 0

  for (const match of text.matchAll(tokens)) {
    const index = match.index
    result.push(text.slice(offset, index))
    if (match[2]) result.push(<a key={index} href={match[2]} target="_blank" rel="noreferrer">{inline(match[1])}</a>)
    else if (match[3]) result.push(<strong key={index}>{match[3]}</strong>)
    else result.push(<code key={index}>{match[4]}</code>)
    offset = index + match[0].length
  }
  result.push(text.slice(offset))
  return result
}

function JobDemo() {
  const [show, setShow] = useState(false)
  return <section className="exercise" lang="ru">
    <h3>AI Job Search Assistant</h3>
    <p>Демонстрационная вакансия из учебного проекта</p>
    <div className="exercise-results">
      <div><strong>Профиль кандидата</strong><p>Frontend Developer · React, TypeScript, Next.js · английский B1 · Молдова</p></div>
      <div><strong>Текст вакансии</strong><p>Junior Frontend Developer · React, TypeScript, REST API · English B1 · Remote, EU residents only</p></div>
    </div>
    <button className="button primary" type="button" aria-expanded={show} aria-controls="demo-result" onClick={() => setShow(current => !current)}>{show ? 'Скрыть результат' : 'Показать пример анализа'}</button>
    <div className="demo-result" id="demo-result" hidden={!show}>
      <h4>Результат анализа</h4>
      <ul>
        <li>React, TypeScript и английский B1 соответствуют требованиям.</li>
        <li>Опыт работы с REST API нужно уточнить.</li>
        <li>Работодатель рассматривает резидентов ЕС. Уточни возможность работы из Молдовы до отклика.</li>
      </ul>
    </div>
  </section>
}

function renderBlock(block: string, language: Language) {
  const lines = block.split('\n')
  if (block === ':::job-demo') return <JobDemo />
  if (block.startsWith(':::') && exercises.has(block.slice(3))) return <Calculator exercise={block.slice(3) as Exercise} language={language} />
  if (block.startsWith('### ')) return <h3>{inline(block.slice(4))}</h3>
  if (block.startsWith('> ')) return <blockquote>{inline(block.slice(2))}</blockquote>
  if (block.startsWith('|') && lines.length > 1) {
    const rows = lines.map(line => line.trim().slice(1, -1).split('|').map(cell => cell.trim()))
    return <div className="table-scroll" tabIndex={0} role="region" aria-label="Таблица из учебных материалов"><table>
      <thead><tr>{rows[0].map((cell, i) => <th key={i} scope="col">{inline(cell)}</th>)}</tr></thead>
      <tbody>{rows.slice(2).map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{inline(cell)}</td>)}</tr>)}</tbody>
    </table></div>
  }
  if (/^(- |\d+\. )/.test(block)) {
    const List = block.startsWith('- ') ? 'ul' : 'ol'
    return <List>{lines.map((line, i) => <li key={i}>{inline(line.replace(/^(- |\d+\. )/, ''))}</li>)}</List>
  }
  return <p>{lines.map((line, i) => <Fragment key={i}>{i > 0 && <br />}{inline(line)}</Fragment>)}</p>
}

export function CourseMaterials({ id, language, module = false }: { id: string; language: Language; module?: boolean }) {
  const text = lessons[`../content/${id}.md`] ?? ''
  const blocks = text.replaceAll('\r', '').trim().split(/\n\s*\n/)
  return <div className="lesson" lang="ru">
    {language !== 'ru' && <p className="language-note" lang={language}><Icon name="globe" size={17} />{translate(language, ['', 'Original course material in Russian', 'Oryginalne materiały w języku rosyjskim'])}</p>}
    {(module ? blocks.slice(3) : blocks).map((block, i) => <Fragment key={i}>
      <div lang={block.startsWith(':::') && block !== ':::job-demo' ? language : undefined} className="lesson-block">{renderBlock(block, language)}</div>
    </Fragment>)}
  </div>
}
