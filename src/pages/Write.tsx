import ReflectionPanel from '../components/ReflectionPanel'
import StepEditor from '../components/StepEditor'
import { NotFound } from '../components/ui'
import { exerciseById } from '../content/exercises'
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
          : 'Read back what you wrote, if you’d like to. Answer only what feels useful.'}
      </p>
      {current ? (
        <StepEditor
          key={current.id}
          step={current}
          value={entry.answers[current.id]}
          onChange={(a) => updateEntry(id, { answers: { ...entry.answers, [current.id]: a } })}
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
