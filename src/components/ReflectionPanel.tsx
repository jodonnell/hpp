import { useState } from 'react'
import { afterLabels, collectThreads } from '../lib/entries'
import { addInsight, addIntention, addTopic, updateEntry, useData } from '../lib/store'
import type { AfterFeeling, Entry, Reflection } from '../types'
import { QuickAdd } from './ui'

/** The reflection that closes every exercise and journal page. Everything in it is optional. */
export default function ReflectionPanel({
  entry,
  question,
}: {
  entry: Entry
  question: string | string[]
}) {
  const data = useData()
  const [thread, setThread] = useState('')
  const r = entry.reflection
  const ideas = Array.isArray(question) ? question : undefined
  const set = (patch: Partial<Reflection>) =>
    updateEntry(entry.id, { reflection: { ...r, ...patch } })

  const toggleThread = (name: string) =>
    set({
      threads: r.threads.includes(name)
        ? r.threads.filter((t) => t !== name)
        : [...r.threads, name],
    })
  const addThread = () => {
    const name = thread.trim().toLowerCase()
    if (name && !r.threads.includes(name)) toggleThread(name)
    setThread('')
  }
  const known = collectThreads(data.entries).map((t) => t.name)
  const threads = [...new Set([...r.threads, ...known])].slice(0, Math.max(12, r.threads.length))

  const field = (key: 'noticed' | 'familiar' | 'strength', label: string, hint?: string) => (
    <label>
      {label}
      {hint && <span className="note">{hint}</span>}
      <textarea rows={3} value={r[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  )

  return (
    <div className="reflection">
      {ideas && (
        <div>
          <span className="label">Some ideas to start from</span>
          <ul>
            {ideas.map((idea) => (
              <li key={idea}>{idea}</li>
            ))}
          </ul>
        </div>
      )}
      {field('noticed', ideas ? 'What do you notice?' : String(question))}
      {(!ideas || r.familiar) &&
        field(
          'familiar',
          'Does any of this feel familiar?',
          'Another time, another relationship, something from earlier in your life.'
        )}
      {(!ideas || r.strength) &&
        field('strength', 'What helped, or what strength do you see in yourself here?')}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          addThread()
        }}
      >
        <label htmlFor="thread">Name a thread</label>
        <p className="note">
          A few words for a theme you might meet again, like “rest” or “asking for help”. Your
          reflections are gathered by thread.
        </p>
        <div className="chips">
          {threads.map((t) => (
            <button
              key={t}
              type="button"
              className="chip"
              aria-pressed={r.threads.includes(t)}
              onClick={() => toggleThread(t)}
            >
              {t}
            </button>
          ))}
          <input
            id="thread"
            placeholder="New thread"
            value={thread}
            onChange={(e) => setThread(e.target.value)}
            onBlur={addThread}
          />
        </div>
      </form>

      <div role="group" aria-label="How are you after writing this?">
        <span className="label">How are you after writing this?</span>
        <div className="chips">
          {(Object.keys(afterLabels) as AfterFeeling[]).map((k) => (
            <button
              key={k}
              className="chip"
              aria-pressed={r.after === k}
              onClick={() => set({ after: r.after === k ? undefined : k })}
            >
              {afterLabels[k]}
            </button>
          ))}
        </div>
        {r.after === 'stirred' && (
          <div className="care" role="status">
            <p>
              That can happen when you write about something that matters. Before you move on, try
              this: feel both feet on the floor. Breathe out slowly, a little longer than you
              breathe in. Name five things you can see.
            </p>
            <p>
              You don’t need to go further today. If the feeling stays strong, reach out to someone
              you trust or your therapist. <a href="#/settings">Find urgent support</a>
            </p>
          </div>
        )}
      </div>

      <div className="carry">
        <h3>Carry something forward</h3>
        <QuickAdd
          id="add-insight"
          label="Keep an insight"
          hint="It will be waiting beside your daily journal."
          button="Keep"
          added={data.insights.filter((i) => i.entryId === entry.id)}
          onAdd={(text) => addInsight(text, entry.id)}
        />
        <QuickAdd
          id="add-topic"
          label="Bring something to therapy"
          hint="Saved to your own list. It isn’t sent to anyone."
          button="Save"
          added={data.topics.filter((t) => t.entryId === entry.id)}
          onAdd={(text) => addTopic(text, entry.id)}
        />
        <QuickAdd
          id="add-intention"
          label="Set an intention"
          hint="You can add a next step and a date later, under Integration."
          button="Set"
          added={data.intentions.filter((i) => i.entryId === entry.id)}
          onAdd={(text) => addIntention({ text, entryId: entry.id })}
        />
      </div>
    </div>
  )
}
