import ReflectionPanel from '../components/ReflectionPanel'
import StepEditor from '../components/StepEditor'
import { NotFound } from '../components/ui'
import { exerciseById } from '../content/exercises'
import { focusOf, optionsFrom, withAnswer, writingText } from '../lib/entries'
import { go } from '../lib/router'
import { updateEntry, useData } from '../lib/store'

/** One step per screen, then the reflection. Every keystroke is saved. */
export default function Write({ id, step }: { id: string; step?: string }) {
  const entry = useData().entries.find((e) => e.id === id)
  const exercise = exerciseById.get(entry?.exerciseId ?? '')
  if (!entry || !exercise) return <NotFound />

  const last = exercise.steps.length + 1
  const n = Math.min(last, Math.max(1, Math.trunc(Number(step)) || 1))
  const current = exercise.steps[n - 1]
  const focus = focusOf(entry)
  const choosing = exercise.steps.findIndex((s) => s.kind === 'choose')
  const written = writingText(entry)
  const finish = () => {
    updateEntry(id, { finished: true })
    go(`entry/${id}`)
  }

  return (
    <div className="inner narrow write">
      <div className="row between">
        <span className="note">
          {exercise.title} · {n} of {last}
        </span>
        <a href={`#/entry/${id}`}>Save and leave</a>
      </div>
      <progress max={last} value={n} aria-label="Progress through this exercise" />
      <h1>{current ? current.title : 'Reflect'}</h1>
      <p className="lead">
        {current
          ? current.prompt
          : 'These questions are ideas, not a checklist. Answer any of them, or none, or write about something else.'}
      </p>
      {focus && n - 1 > choosing && <p className="focus serif">{focus}</p>}
      {!current && written && (
        <details>
          <summary>Read back what you wrote</summary>
          <p className="writing">{written}</p>
        </details>
      )}
      {current ? (
        <StepEditor
          key={current.id}
          step={current}
          value={entry.answers[current.id]}
          options={'from' in current ? optionsFrom(entry.answers[current.from]) : undefined}
          onChange={(a) =>
            updateEntry(id, { answers: withAnswer(exercise.steps, entry.answers, current.id, a) })
          }
        />
      ) : (
        <ReflectionPanel entry={entry} question={exercise.reflection} />
      )}
      <div className="row between foot">
        {n > 1 ? (
          <a className="button" href={`#/write/${id}/${n - 1}`}>
            Back
          </a>
        ) : (
          <span />
        )}
        {current ? (
          <a className="button primary" href={`#/write/${id}/${n + 1}`}>
            {n === last - 1 ? 'Go to reflection' : 'Next'}
          </a>
        ) : (
          <button className="primary" onClick={finish}>
            Finish
          </button>
        )}
      </div>
    </div>
  )
}
