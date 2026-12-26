import { useState } from 'react'
import { ConfirmButton, EntryCard, PageHead, QuickAdd } from '../components/ui'
import { exercises } from '../content/exercises'
import { addDays, daysSince, formatDate, isDateKey, nowIso, todayKey } from '../lib/dates'
import { dayOf, dueIntentions, hasWriting, newestFirst } from '../lib/entries'
import {
  addIntention,
  addTopic,
  removeIntention,
  removeTopic,
  updateIntention,
  updateTopic,
  useData,
} from '../lib/store'
import type { Closeness, Intention } from '../types'

const closeness: Record<Closeness, string> = {
  hardly: 'Hardly yet',
  somewhat: 'Somewhat',
  mostly: 'Mostly',
}

function IntentionCard({ intention, due }: { intention: Intention; due: boolean }) {
  const [note, setNote] = useState('')
  const { id, checkIns, status } = intention
  const checkIn = (c: Closeness) => {
    updateIntention(id, {
      checkIns: [...checkIns, { at: nowIso(), closeness: c, note: note.trim() }],
      // Checking in settles a due reminder and sets the next one a week out.
      revisitOn: due ? addDays(todayKey(), 7) : intention.revisitOn,
    })
    setNote('')
  }
  return (
    <article className="intention">
      <label>
        {due ? 'Ready to revisit' : 'Intention'}
        <input
          className="serif big"
          value={intention.text}
          onChange={(e) => updateIntention(id, { text: e.target.value })}
        />
      </label>
      <div className="row filters">
        <label className="grow">
          Next small step
          <input
            value={intention.nextStep}
            placeholder="Something you could do this week"
            onChange={(e) => updateIntention(id, { nextStep: e.target.value })}
          />
        </label>
        <label>
          Revisit on
          <input
            type="date"
            value={intention.revisitOn ?? ''}
            onChange={(e) =>
              updateIntention(id, {
                revisitOn: isDateKey(e.target.value) ? e.target.value : undefined,
              })
            }
          />
        </label>
      </div>
      {checkIns.length > 0 && (
        <ol className="checkins">
          {checkIns.map((c, i) => (
            <li key={i} className={c.closeness}>
              <strong>{closeness[c.closeness]}</strong>
              <span>{c.note}</span>
              <time className="note">{formatDate(c.at)}</time>
            </li>
          ))}
        </ol>
      )}
      {status === 'active' && (
        <div className="check-in">
          <label>
            How has it been going?
            <input
              value={note}
              placeholder="A note, if you like"
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <div className="chips">
            {(Object.keys(closeness) as Closeness[]).map((c) => (
              <button key={c} className="chip" onClick={() => checkIn(c)}>
                {closeness[c]}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="row">
        {status === 'active' ? (
          <>
            <button className="small" onClick={() => updateIntention(id, { status: 'complete' })}>
              This is part of me now
            </button>
            <button
              className="quiet small"
              onClick={() => updateIntention(id, { status: 'released' })}
            >
              Let it go
            </button>
          </>
        ) : (
          <button className="small" onClick={() => updateIntention(id, { status: 'active' })}>
            Take it up again
          </button>
        )}
        <ConfirmButton
          label="Delete"
          question="Delete this intention?"
          confirm="Delete"
          onConfirm={() => removeIntention(id)}
        />
      </div>
    </article>
  )
}

export default function Integration() {
  const data = useData()
  const due = new Set(dueIntentions(data).map((i) => i.id))
  const active = data.intentions
    .filter((i) => i.status === 'active')
    .sort((a, b) => Number(due.has(b.id)) - Number(due.has(a.id)))
  const past = data.intentions.filter((i) => i.status !== 'active')
  const open = data.topics.filter((t) => !t.discussed)
  const discussed = data.topics.filter((t) => t.discussed)
  const old = data.entries
    .filter((e) => hasWriting(e) && daysSince(dayOf(e)) >= 28)
    .sort(newestFirst)
    .slice(-3)

  const topic = (t: (typeof data.topics)[number]) => (
    <li key={t.id}>
      <label className="check">
        <input
          type="checkbox"
          checked={t.discussed}
          onChange={(e) => updateTopic(t.id, { discussed: e.target.checked })}
        />
        {t.text}
      </label>
      <span className="row">
        {t.entryId && <a href={`#/entry/${t.entryId}`}>Where it came from</a>}
        <button
          className="remove"
          aria-label={`Remove ${t.text}`}
          onClick={() => removeTopic(t.id)}
        >
          ×
        </button>
      </span>
    </li>
  )

  return (
    <div className="inner">
      <PageHead title="Integration">
        <p className="lead">Where what you’re learning meets the rest of your week.</p>
      </PageHead>
      <div className="with-aside">
        <section>
          <h2>Intentions</h2>
          {active.map((i) => (
            <IntentionCard key={i.id} intention={i} due={due.has(i.id)} />
          ))}
          <QuickAdd
            id="new-intention"
            label="Set a new intention"
            button="Set"
            onAdd={(text) => addIntention({ text })}
          />
          {past.length > 0 && (
            <details>
              <summary>Completed and released ({past.length})</summary>
              {past.map((i) => (
                <IntentionCard key={i.id} intention={i} due={false} />
              ))}
            </details>
          )}
        </section>
        <aside>
          <section className="panel">
            <h2>To bring to therapy</h2>
            <p className="note">This list is yours. Nothing on it is shared with your therapist.</p>
            <ul className="topics">{open.map(topic)}</ul>
            <QuickAdd id="new-topic" label="Add a topic" button="Add" onAdd={(t) => addTopic(t)} />
            {discussed.length > 0 && (
              <details>
                <summary>Talked about ({discussed.length})</summary>
                <ul className="topics">{discussed.map(topic)}</ul>
              </details>
            )}
          </section>
          <section>
            <h2>Exercises for integration</h2>
            <ul className="doorways">
              {exercises
                .filter((e) => e.theme === 'integration')
                .map((e) => (
                  <li key={e.id}>
                    <a href={`#/exercise/${e.id}`}>{e.title}</a>
                  </li>
                ))}
            </ul>
          </section>
        </aside>
      </div>
      {old.length > 0 && (
        <section>
          <h2>Look back to see how far you’ve come</h2>
          <p>Reread something from a month or more ago, and add a note about what you see now.</p>
          <div className="cards">
            {old.map((e) => (
              <EntryCard key={e.id} entry={e} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
