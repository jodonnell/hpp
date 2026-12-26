import { useState } from 'react'
import { EntryCard, NotFound, PageHead, ThemeTag } from '../components/ui'
import { exerciseById, exercises } from '../content/exercises'
import { themes } from '../content/themes'
import { hasWriting, newEntry, newestFirst } from '../lib/entries'
import { go } from '../lib/router'
import { addEntry, useData } from '../lib/store'

export function ExerciseList({ theme }: { theme?: string }) {
  const [short, setShort] = useState(false)
  const shown = themes.filter((t) => !themes.some((x) => x.id === theme) || t.id === theme)
  return (
    <div className="inner">
      <PageHead title="Exercises">
        <nav className="chips" aria-label="Filter by theme">
          <a
            className="chip"
            href="#/exercises"
            aria-current={shown.length > 1 ? 'page' : undefined}
          >
            All
          </a>
          {themes.map((t) => (
            <a
              key={t.id}
              className="chip"
              href={`#/exercises/${t.id}`}
              aria-current={theme === t.id ? 'page' : undefined}
            >
              {t.name}
            </a>
          ))}
        </nav>
        <label className="check">
          <input type="checkbox" checked={short} onChange={(e) => setShort(e.target.checked)} />
          Ten minutes or less
        </label>
      </PageHead>
      {shown.map((t) => {
        const list = exercises.filter((e) => e.theme === t.id && (!short || e.minutes <= 10))
        return (
          <section key={t.id} className="theme-section">
            <div className={`theme-title ${t.id}`}>
              <h2>{t.name}</h2>
              <p>{t.description}</p>
            </div>
            <ul className="exercise-list">
              {list.map((e) => (
                <li key={e.id}>
                  <a href={`#/exercise/${e.id}`}>
                    <strong>{e.title}</strong>
                    <span>{e.summary}</span>
                    <span className="note">
                      About {e.minutes} minutes · {e.depth}
                    </span>
                  </a>
                </li>
              ))}
              {list.length === 0 && <li className="note">Nothing this short here yet.</li>}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export function ExerciseIntro({ id }: { id: string }) {
  const { entries } = useData()
  const [copied, setCopied] = useState<'yes' | 'failed'>()
  const exercise = exerciseById.get(id)
  if (!exercise) return <NotFound />

  const mine = entries.filter((e) => e.exerciseId === id).sort(newestFirst)
  const earlier = mine.filter(hasWriting)
  const begin = () => {
    // Reuse a page that was opened and left blank, so they don't pile up.
    const blank = mine.find((e) => !hasWriting(e) && !e.finished)
    const entry = blank ?? newEntry({ kind: 'exercise', exerciseId: id })
    if (!blank) addEntry(entry)
    go(`write/${entry.id}/1`)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <div className="inner narrow">
      <PageHead title={exercise.title}>
        <p className="lead">{exercise.summary}</p>
        <div className="row">
          <ThemeTag theme={exercise.theme} />
          <span className="note">
            About {exercise.minutes} minutes · {exercise.depth}
          </span>
        </div>
      </PageHead>
      {exercise.care && <p className="care">{exercise.care}</p>}
      <h2>Why this can help</h2>
      <p>{exercise.why}</p>
      <h2>What you’ll do</h2>
      <ol className="outline">
        {exercise.steps.map((s) => (
          <li key={s.id}>{s.title}</li>
        ))}
        <li>Reflect</li>
      </ol>
      <div className="row">
        <button className="primary" onClick={begin}>
          {earlier.length ? 'Begin again' : 'Begin'}
        </button>
        <button className="quiet" onClick={copy}>
          Copy link to this exercise
        </button>
        <span className="note" role="status">
          {copied === 'yes' && 'Copied. It opens the exercise, not your writing.'}
          {copied === 'failed' && 'Couldn’t copy. Use the address bar instead.'}
        </span>
      </div>
      {earlier.length > 0 && (
        <section>
          <h2>When you’ve done this before</h2>
          <div className="cards">
            {earlier.map((e) => (
              <EntryCard key={e.id} entry={e} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
