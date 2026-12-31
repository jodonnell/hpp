import ReflectionPanel from '../components/ReflectionPanel'
import StepEditor from '../components/StepEditor'
import { PageHead, QuickAdd } from '../components/ui'
import { addDays, formatDate, isDateKey, todayKey } from '../lib/dates'
import {
  answerText,
  collectAffirmations,
  dailySteps,
  hasReflection,
  hasWriting,
  newEntry,
  titleOf,
} from '../lib/entries'
import { go } from '../lib/router'
import { addEntry, addInsight, removeInsight, updateEntry, useData } from '../lib/store'
import type { Answer } from '../types'

function Insights({ onWrite }: { onWrite: (text: string) => void }) {
  const data = useData()
  const byId = new Map(data.entries.map((e) => [e.id, e]))
  const affirmations = collectAffirmations(data.entries)
  return (
    <aside className="insights">
      {affirmations.length > 0 && (
        <>
          <h2>Affirmations to practice</h2>
          <ul className="affirmations">
            {affirmations.map(({ text, entry }) => (
              <li key={text}>
                <p className="serif">{text}</p>
                <p className="note">
                  <a href={`#/entry/${entry.id}`}>{titleOf(entry)}</a>
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
      <h2>Insights from your exercises</h2>
      {data.insights.length === 0 && (
        <p>
          When an exercise shows you something worth keeping, save it at the end and it appears
          here.
        </p>
      )}
      <ul>
        {[...data.insights].reverse().map((i) => {
          const source = i.entryId ? byId.get(i.entryId) : undefined
          return (
            <li key={i.id}>
              <p className="serif">{i.text}</p>
              <p className="note">
                {formatDate(i.createdAt)}
                {source && (
                  <>
                    {' · '}
                    <a href={`#/entry/${source.id}`}>{titleOf(source)}</a>
                  </>
                )}
              </p>
              <div className="row">
                <button className="small" onClick={() => onWrite(i.text)}>
                  Write about this
                </button>
                <button
                  className="quiet small"
                  aria-label={`Remove insight: ${i.text}`}
                  onClick={() => removeInsight(i.id)}
                >
                  Remove
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      <QuickAdd
        id="journal-insight"
        label="Add an insight"
        button="Keep"
        onAdd={(t) => addInsight(t)}
      />
    </aside>
  )
}

export default function Journal({ date }: { date?: string }) {
  const { entries } = useData()
  const today = todayKey()
  const day = isDateKey(date) && date <= today ? date : today
  const entry = entries.find((e) => e.kind === 'daily' && e.date === day)
  const written = new Set(entries.filter((e) => e.date && hasWriting(e)).map((e) => e.date))

  // The page is only created once there is something to put on it.
  const save = (stepId: string, answer: Answer) => {
    const current = entry ?? newEntry({ kind: 'daily', date: day })
    const answers = { ...current.answers, [stepId]: answer }
    if (entry) updateEntry(entry.id, { answers })
    else addEntry({ ...current, answers })
  }
  const writeAbout = (text: string) => {
    const page = entry?.answers.page
    const before = page?.kind === 'text' && page.text.trim() ? `${page.text.trimEnd()}\n\n` : ''
    save('page', { kind: 'text', text: `${before}“${text}”\n\n` })
    const field = document.getElementById('daily-page')?.querySelector('textarea')
    field?.focus()
    field?.scrollIntoView?.({ block: 'center' })
  }

  const weekEnd = addDays(day, 3) > today ? today : addDays(day, 3)
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekEnd, i - 6))

  return (
    <div className="inner">
      <PageHead title={formatDate(day, 'long')}>
        <div className="row">
          <nav className="days" aria-label="Journal days">
            {week.map((d) => (
              <a
                key={d}
                href={`#/journal/${d}`}
                aria-current={d === day ? 'date' : undefined}
                aria-label={`${formatDate(d, 'long')}${written.has(d) ? ', written' : ''}`}
                className={written.has(d) ? 'written' : undefined}
              >
                {Number(d.slice(8))}
              </a>
            ))}
          </nav>
          <label className="inline">
            Go to
            <input
              type="date"
              max={today}
              value={day}
              onChange={(e) => isDateKey(e.target.value) && go(`journal/${e.target.value}`)}
            />
          </label>
          {day !== today && <a href="#/journal">Back to today</a>}
        </div>
      </PageHead>

      <div className="with-aside">
        <div key={day}>
          {dailySteps.map((step, i) => {
            const answer = entry?.answers[step.id]
            const editor = (
              <>
                <p>{step.prompt}</p>
                <StepEditor step={step} value={answer} onChange={(a) => save(step.id, a)} />
              </>
            )
            if (step.kind === 'feelings') {
              const words = answerText(answer, step)
              return (
                <details key={step.id} className="panel">
                  <summary>
                    {step.title}
                    {words && `: ${words}`}
                  </summary>
                  {editor}
                </details>
              )
            }
            return (
              <section key={step.id} id={`daily-${step.id}`} className="daily-step">
                {i > 0 && <h2>{step.title}</h2>}
                {editor}
              </section>
            )
          })}
          {entry && hasWriting(entry) ? (
            <details className="panel" open={hasReflection(entry) || undefined}>
              <summary>Close with a reflection</summary>
              <ReflectionPanel entry={entry} question="Reading this back, what do you notice?" />
            </details>
          ) : (
            <p className="note">Once you’ve written something, you can close with a reflection.</p>
          )}
        </div>
        <Insights onWrite={writeAbout} />
      </div>
    </div>
  )
}
