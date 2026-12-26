import { useState } from 'react'
import { PageHead, ThemeTag } from '../components/ui'
import { dateKey, daysSince, formatDate, fromKey, todayKey } from '../lib/dates'
import {
  buildDigest,
  collectThreads,
  dayOf,
  hasReflection,
  newestFirst,
  themeOf,
  titleOf,
  withinDays,
} from '../lib/entries'
import { download } from '../lib/files'
import { useData } from '../lib/store'
import type { Entry } from '../types'

function ThreadTimeline({
  entries,
  days,
  active,
}: {
  entries: Entry[]
  days: number
  active?: string
}) {
  const threads = collectThreads(entries)
  if (!threads.length) return null
  const span = Math.max(1, days || Math.max(...entries.map((e) => daysSince(dayOf(e)))))
  const start = fromKey(todayKey())
  start.setDate(start.getDate() - span)
  return (
    <section>
      <h2>Threads over time</h2>
      <p>
        Each dot is a reflection where you named that thread. Choose a thread to read them together.
      </p>
      <ul className="threads">
        {threads.map((t) => (
          <li key={t.name}>
            <a
              href={
                active === t.name ? '#/reflections' : `#/reflections/${encodeURIComponent(t.name)}`
              }
              aria-current={active === t.name ? 'true' : undefined}
            >
              <strong>{t.name}</strong>
              <span className="track" aria-hidden="true">
                {t.entries.map((e) => (
                  <i key={e.id} style={{ left: `${100 - (daysSince(dayOf(e)) / span) * 100}%` }} />
                ))}
              </span>
              <span className="count">
                {t.entries.length} {t.entries.length === 1 ? 'time' : 'times'}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="axis note" aria-hidden="true">
        <span>{formatDate(dateKey(start))}</span>
        <span>Today</span>
      </p>
    </section>
  )
}

function Review({ entries }: { entries: Entry[] }) {
  const data = useData()
  const [includeWriting, setIncludeWriting] = useState(false)
  const [includeInsights, setIncludeInsights] = useState(true)
  const [status, setStatus] = useState('')
  const digest = buildDigest(data, entries, { includeWriting, includeInsights })
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(digest)
      setStatus('Copied.')
    } catch {
      setStatus('Couldn’t copy. Download the file instead.')
    }
  }
  return (
    <details className="panel">
      <summary>Gather these reflections for a closer look</summary>
      <p>
        This puts the {entries.length} {entries.length === 1 ? 'reflection' : 'reflections'} on this
        page into one document, with a request to look for patterns, changes and strengths. You can
        read it yourself, bring it to therapy, or give it to an AI assistant such as Claude.
      </p>
      <p className="care">
        Nothing is sent from here. Once you paste or share the document somewhere else, that place’s
        privacy rules apply. Check it for names and details first.
      </p>
      <label className="check">
        <input
          type="checkbox"
          checked={includeInsights}
          onChange={(e) => setIncludeInsights(e.target.checked)}
        />
        Include insights I kept
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={includeWriting}
          onChange={(e) => setIncludeWriting(e.target.checked)}
        />
        Include the full writing, not only the reflections
      </label>
      <pre tabIndex={0} aria-label="Preview">
        {digest}
      </pre>
      <div className="row">
        <button className="primary" onClick={copy}>
          Copy
        </button>
        <button onClick={() => download(`reflections-${todayKey()}.md`, digest, 'text/markdown')}>
          Download
        </button>
        <span className="note" role="status">
          {status}
        </span>
      </div>
    </details>
  )
}

export default function Reflections({ thread }: { thread?: string }) {
  const { entries } = useData()
  const [days, setDays] = useState(90)
  const inRange = withinDays(entries.filter(hasReflection), days)
  const shown = inRange
    .filter((e) => !thread || e.reflection.threads.some((t) => t.trim().toLowerCase() === thread))
    .sort(newestFirst)

  return (
    <div className="inner">
      <PageHead title="Reflections">
        <p className="lead">What you noticed after writing, gathered in one place.</p>
        <label className="inline">
          From
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={30}>the last 30 days</option>
            <option value={90}>the last 3 months</option>
            <option value={365}>the last year</option>
            <option value={0}>all time</option>
          </select>
        </label>
      </PageHead>

      <ThreadTimeline entries={inRange} days={days} active={thread} />
      {shown.length > 0 && <Review entries={shown} />}

      <section>
        <div className="row">
          <h2>{thread ? `“${thread}”` : 'All reflections'}</h2>
          {thread && <a href="#/reflections">Show all</a>}
        </div>
        {shown.length === 0 && (
          <p>No reflections in this period. Each piece of writing ends with one.</p>
        )}
        <div className="reflection-list">
          {shown.map((e) => (
            <article key={e.id}>
              <div>
                <time>{formatDate(dayOf(e))}</time>
                <ThemeTag theme={themeOf(e)} />
                <a href={`#/entry/${e.id}`}>{themeOf(e) ? titleOf(e) : 'Read the page'}</a>
              </div>
              <div>
                {e.reflection.noticed && <p className="serif big">{e.reflection.noticed}</p>}
                {e.reflection.familiar && (
                  <p>
                    <span className="note">Familiar:</span> {e.reflection.familiar}
                  </p>
                )}
                {e.reflection.strength && (
                  <p>
                    <span className="note">What helped:</span> {e.reflection.strength}
                  </p>
                )}
                <p className="note">{e.reflection.threads.join(' · ')}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
