import { useState } from 'react'
import ClusterMap from '../components/ClusterMap'
import { ConfirmButton, EntryCard, NotFound, PageHead, ThemeTag } from '../components/ui'
import { exerciseById } from '../content/exercises'
import { daysSince, formatDate, nowIso } from '../lib/dates'
import {
  afterLabels,
  answerText,
  continueWith,
  dayOf,
  hasReflection,
  hasWriting,
  newestFirst,
  stepsOf,
  themeOf,
  titleOf,
  unexplored,
} from '../lib/entries'
import { go } from '../lib/router'
import { addEntry, removeEntry, setLink, updateEntry, useData } from '../lib/store'

export default function EntryPage({ id }: { id: string }) {
  const data = useData()
  const [later, setLater] = useState('')
  const entry = data.entries.find((e) => e.id === id)
  if (!entry) return <NotFound />

  const r = entry.reflection
  const steps = stepsOf(entry)
  const asked = exerciseById.get(entry.exerciseId ?? '')?.reflection
  const question = typeof asked === 'string' ? asked : 'What I noticed'
  const remaining = entry.finished ? unexplored(entry, data.entries) : []
  const explore = (item: string) => {
    const next = continueWith(entry, item)
    addEntry(next)
    setLink(id, next.id, true)
    // The list and the choice are already made, so start at the step after them.
    go(`write/${next.id}/3`)
  }
  const linked = data.entries.filter((e) => entry.links.includes(e.id))
  const linkable = data.entries
    .filter((e) => e.id !== id && !entry.links.includes(e.id) && hasWriting(e))
    .sort(newestFirst)
  const carried = [
    ...data.insights.filter((i) => i.entryId === id).map((i) => ({ ...i, label: 'Insight' })),
    ...data.topics.filter((i) => i.entryId === id).map((i) => ({ ...i, label: 'For therapy' })),
    ...data.intentions.filter((i) => i.entryId === id).map((i) => ({ ...i, label: 'Intention' })),
  ]
  const edit = (step: number) =>
    entry.kind === 'daily' ? `#/journal/${entry.date}` : `#/write/${id}/${step}`

  return (
    <article className="inner narrow entry">
      <PageHead title={titleOf(entry)}>
        <div className="row">
          {entry.kind === 'exercise' && <ThemeTag theme={themeOf(entry)} />}
          <time>{formatDate(dayOf(entry), 'long')}</time>
        </div>
        <div className="row">
          {steps.length > 0 && (
            <a className="button" href={edit(1)}>
              {entry.finished ? 'Edit' : 'Continue writing'}
            </a>
          )}
          <button
            aria-pressed={entry.bookmarked}
            onClick={() => updateEntry(id, { bookmarked: !entry.bookmarked })}
          >
            {entry.bookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
          <ConfirmButton
            label="Delete"
            question="Delete this entry for good?"
            confirm="Delete"
            onConfirm={() => {
              removeEntry(id)
              go('writing')
            }}
          />
        </div>
      </PageHead>

      {steps.map((step) => {
        const answer = entry.answers[step.id]
        const text = answerText(answer, step)
        if (!answer || !text) return null
        return (
          <section key={step.id}>
            <h2>{step.title}</h2>
            {answer.kind === 'cluster' ? (
              <ClusterMap
                center={answer.center || (step.kind === 'cluster' ? step.center : '')}
                branches={answer.branches}
              />
            ) : (
              <p className="writing">{text}</p>
            )}
          </section>
        )
      })}
      {steps.length === 0 &&
        Object.entries(entry.answers).map(([key, a]) => (
          <p key={key} className="writing">
            {answerText(a)}
          </p>
        ))}

      {hasReflection(entry) ? (
        <section className="panel">
          <h2>Reflection</h2>
          {r.noticed && (
            <>
              <h3>{question}</h3>
              <p className="writing">{r.noticed}</p>
            </>
          )}
          {r.familiar && (
            <>
              <h3>What feels familiar</h3>
              <p className="writing">{r.familiar}</p>
            </>
          )}
          {r.strength && (
            <>
              <h3>What helped</h3>
              <p className="writing">{r.strength}</p>
            </>
          )}
          <div className="row">
            {r.threads.map((t) => (
              <a key={t} className="chip" href={`#/reflections/${encodeURIComponent(t)}`}>
                {t}
              </a>
            ))}
            {r.after && (
              <span className="note">Afterward: {afterLabels[r.after].toLowerCase()}</span>
            )}
          </div>
        </section>
      ) : (
        steps.length > 0 && (
          <p>
            <a href={edit(steps.length + 1)}>Add a reflection</a>
          </p>
        )
      )}

      {remaining.length > 0 && (
        <section>
          <h2>Explore another from your list</h2>
          <p>Each one gets its own page, connected to this one. There’s no need to do them all.</p>
          <div className="chips">
            {remaining.map((item) => (
              <button key={item} className="chip" onClick={() => explore(item)}>
                {item}
              </button>
            ))}
          </div>
        </section>
      )}

      {carried.length > 0 && (
        <section>
          <h2>Carried forward</h2>
          <ul className="plain">
            {carried.map((c) => (
              <li key={c.id}>
                <span className="note">{c.label}</span> {c.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {(daysSince(dayOf(entry)) > 0 || entry.laterNotes.length > 0) && (
        <section>
          <h2>Coming back to this</h2>
          <p className="note">
            Your reflection was for the day you wrote. This is for rereading it later.
          </p>
          {entry.laterNotes.map((n, i) => (
            <div key={i} className="later">
              <time className="note">{formatDate(n.at)}</time>
              <p className="writing">{n.text}</p>
            </div>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!later.trim()) return
              updateEntry(id, {
                laterNotes: [...entry.laterNotes, { at: nowIso(), text: later.trim() }],
              })
              setLater('')
            }}
          >
            <label>
              What has changed since you wrote this?
              <textarea rows={2} value={later} onChange={(e) => setLater(e.target.value)} />
            </label>
            <button type="submit">Add note</button>
          </form>
        </section>
      )}

      <section>
        <h2>Connected entries</h2>
        <div className="cards">
          {linked.map((e) => (
            <div key={e.id} className="linked">
              <EntryCard entry={e} />
              <button className="quiet small" onClick={() => setLink(id, e.id, false)}>
                Disconnect
              </button>
            </div>
          ))}
        </div>
        {linkable.length > 0 && (
          <label>
            Connect another entry
            <select value="" onChange={(e) => e.target.value && setLink(id, e.target.value, true)}>
              <option value="">Choose…</option>
              {linkable.map((e) => (
                <option key={e.id} value={e.id}>
                  {formatDate(dayOf(e))}: {titleOf(e)}
                </option>
              ))}
            </select>
          </label>
        )}
      </section>
    </article>
  )
}
