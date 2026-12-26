import RiverScene from '../components/RiverScene'
import { EntryCard } from '../components/ui'
import { doorways } from '../content/themes'
import { formatDate, todayKey } from '../lib/dates'
import { dueIntentions, excerpt, hasWriting, newestFirst, themeOf } from '../lib/entries'
import { useData } from '../lib/store'
import type { ThemeId } from '../types'

export default function Home() {
  const data = useData()
  const today = data.entries.find((e) => e.date === todayKey())
  const drafts = data.entries.filter((e) => !e.finished && hasWriting(e)).sort(newestFirst)
  const due = dueIntentions(data)
  const insight = data.insights.at(-1)
  const written: Partial<Record<ThemeId, number>> = {}
  for (const entry of data.entries.filter(hasWriting)) {
    const theme = themeOf(entry)
    if (theme) written[theme] = (written[theme] ?? 0) + 1
  }

  return (
    <>
      <RiverScene written={written} />

      <div className="inner home">
        <section>
          <h2>{formatDate(todayKey(), 'long')}</h2>
          <p className="serif">
            {today && hasWriting(today)
              ? excerpt(today)
              : 'Today’s page is open. A line is enough.'}
          </p>
          <a className="button primary" href="#/journal">
            {today && hasWriting(today) ? 'Continue today’s page' : 'Write in your daily journal'}
          </a>
        </section>

        <section>
          <h2>Start from what’s happening</h2>
          <ul className="doorways">
            {doorways.map((d) => (
              <li key={d.exerciseId}>
                <a href={`#/exercise/${d.exerciseId}`}>{d.says}</a>
              </li>
            ))}
          </ul>
        </section>

        {(due.length > 0 || drafts.length > 0 || insight) && (
          <section className="wide">
            <h2>Waiting for you</h2>
            <div className="cards">
              {due.map((i) => (
                <a key={i.id} className="card" href="#/integration">
                  <span className="note">An intention to revisit</span>
                  <strong>{i.text}</strong>
                </a>
              ))}
              {drafts.slice(0, 3).map((e) => (
                <EntryCard key={e.id} entry={e} />
              ))}
              {insight && (
                <a className="card" href="#/journal">
                  <span className="note">Your latest insight</span>
                  <span className="serif">{insight.text}</span>
                </a>
              )}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
