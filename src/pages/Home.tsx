import { EntryCard } from '../components/ui'
import { doorways, themes } from '../content/themes'
import { formatDate, todayKey } from '../lib/dates'
import { dueIntentions, excerpt, hasWriting, newestFirst } from '../lib/entries'
import { useData } from '../lib/store'

export default function Home() {
  const data = useData()
  const today = data.entries.find((e) => e.date === todayKey())
  const drafts = data.entries.filter((e) => !e.finished && hasWriting(e)).sort(newestFirst)
  const due = dueIntentions(data)
  const insight = data.insights.at(-1)

  return (
    <>
      <section className="water">
        <div className="inner">
          <h1>Where would you like to step in?</h1>
          <p>There is no order to follow. Start with whatever is closest.</p>
          <nav className="stones" aria-label="Themes">
            {themes.map((t) => (
              <a key={t.id} className={`stone ${t.id}`} href={`#/exercises/${t.id}`}>
                <strong>{t.name}</strong>
                <span>{t.tagline}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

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
