import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { bodyAreas, feelingBank } from '../content/feelings'
import { blankAnswer } from '../lib/entries'
import type { Answer, Step } from '../types'
import ClusterMap from './ClusterMap'

type Of<K extends Answer['kind']> = Extract<Answer, { kind: K }>

const replaceAt = <T,>(items: T[], index: number, item: T) => {
  const copy = [...items]
  copy[index] = item
  return copy
}
const removeAt = <T,>(items: T[], index: number) => items.filter((_, i) => i !== index)

/** Enter moves to the next field in the same editor instead of doing nothing. */
function nextOnEnter(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
  if (!(e.target instanceof HTMLInputElement)) return
  e.preventDefault()
  const fields = [...e.currentTarget.querySelectorAll('input')]
  fields[fields.indexOf(e.target) + 1]?.focus()
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="remove" aria-label={label} onClick={onClick}>
      ×
    </button>
  )
}

/** Editable lines with one blank line always waiting at the end. */
function Lines(props: {
  items: string[]
  label: string
  placeholder: string
  onChange: (items: string[]) => void
}) {
  return (
    <ul className="lines">
      {[...props.items, ''].map((item, i) => (
        <li key={i}>
          <input
            value={item}
            aria-label={`${props.label} ${i + 1}`}
            placeholder={i === props.items.length ? props.placeholder : undefined}
            onChange={(e) => props.onChange(replaceAt(props.items, i, e.target.value))}
          />
          {i < props.items.length && (
            <RemoveButton
              label={`Remove ${item || 'blank line'}`}
              onClick={() => props.onChange(removeAt(props.items, i))}
            />
          )}
        </li>
      ))}
    </ul>
  )
}

function Timer({ minutes }: { minutes: number }) {
  const [endsAt, setEndsAt] = useState<number>()
  const [left, setLeft] = useState(minutes * 60)
  useEffect(() => {
    if (endsAt === undefined) return
    const tick = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(seconds)
      if (seconds === 0) setEndsAt(undefined)
    }, 250)
    return () => clearInterval(tick)
  }, [endsAt])

  if (endsAt === undefined) {
    return (
      <div className="row">
        <button
          onClick={() => {
            setLeft(minutes * 60)
            setEndsAt(Date.now() + minutes * 60_000)
          }}
        >
          {left === 0 ? 'Start again' : `Start a ${minutes}-minute timer`}
        </button>
        <span className="note" role="status">
          {left === 0 ? 'Time. Finish your sentence, or keep going.' : 'Optional'}
        </span>
      </div>
    )
  }
  return (
    <div className="row">
      <span className="clock">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </span>
      <button
        className="quiet"
        onClick={() => {
          setEndsAt(undefined)
          setLeft(minutes * 60)
        }}
      >
        Stop timer
      </button>
    </div>
  )
}

function FeelingPicker({
  value,
  onChange,
}: {
  value: Of<'feelings'>
  onChange: (a: Answer) => void
}) {
  const [own, setOwn] = useState('')
  const { words } = value
  const toggle = (word: string) =>
    onChange({
      kind: 'feelings',
      words: words.includes(word) ? words.filter((w) => w !== word) : [...words, word],
    })
  const known = new Set(feelingBank.flatMap((f) => f.words))
  const chip = (word: string) => (
    <button
      key={word}
      className="chip"
      aria-pressed={words.includes(word)}
      onClick={() => toggle(word)}
    >
      {word}
    </button>
  )
  const addOwn = () => {
    const word = own.trim().toLowerCase()
    if (word && !words.includes(word)) toggle(word)
    setOwn('')
  }
  return (
    <div className="bank">
      {feelingBank.map((f) => (
        <div key={f.family} role="group" aria-label={f.family}>
          <span className="family">{f.family}</span>
          <div className="chips">{f.words.map(chip)}</div>
        </div>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          addOwn()
        }}
      >
        <span className="family">Your own</span>
        <div className="chips">
          {words.filter((w) => !known.has(w)).map(chip)}
          <input
            aria-label="Add your own feeling word"
            placeholder="Another word"
            value={own}
            onChange={(e) => setOwn(e.target.value)}
            onBlur={addOwn}
          />
        </div>
      </form>
    </div>
  )
}

function BodyPicker({ value, onChange }: { value: Of<'body'>; onChange: (a: Answer) => void }) {
  const { marks } = value
  const set = (next: typeof marks) => onChange({ kind: 'body', marks: next })
  return (
    <div className="body-list">
      {bodyAreas.map((area) => {
        const index = marks.findIndex((m) => m.area === area)
        const on = index >= 0
        return (
          <div key={area} className="row">
            <button
              className="chip"
              aria-pressed={on}
              onClick={() => set(on ? removeAt(marks, index) : [...marks, { area, sensation: '' }])}
            >
              {area}
            </button>
            {on && (
              <input
                aria-label={`What you notice: ${area}`}
                placeholder="Tight, warm, heavy…"
                value={marks[index].sensation}
                onChange={(e) => set(replaceAt(marks, index, { area, sensation: e.target.value }))}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

function ClusterEditor(props: {
  value: Of<'cluster'>
  placeholder: string
  onChange: (a: Answer) => void
}) {
  const { value } = props
  const set = (patch: Partial<Of<'cluster'>>) => props.onChange({ ...value, ...patch })
  return (
    <div className="cluster-editor">
      <ClusterMap center={value.center || props.placeholder} branches={value.branches} />
      <label>
        In the center
        <input
          value={value.center}
          placeholder={props.placeholder}
          onChange={(e) => set({ center: e.target.value })}
        />
      </label>
      <div className="branches">
        {[...value.branches, { text: '', children: [] }].map((branch, i) => {
          const exists = i < value.branches.length
          return (
            <div key={i} className="branch">
              <div className="row nowrap">
                <input
                  value={branch.text}
                  aria-label={`Branch ${i + 1}`}
                  placeholder={exists ? 'Branch' : 'Add a branch'}
                  onChange={(e) =>
                    set({
                      branches: replaceAt(value.branches, i, { ...branch, text: e.target.value }),
                    })
                  }
                />
                {exists && (
                  <RemoveButton
                    label={`Remove branch ${branch.text || i + 1}`}
                    onClick={() => set({ branches: removeAt(value.branches, i) })}
                  />
                )}
              </div>
              {exists && (
                <Lines
                  items={branch.children}
                  label={`Offshoot of ${branch.text || `branch ${i + 1}`}`}
                  placeholder="Add an offshoot"
                  onChange={(children) =>
                    set({ branches: replaceAt(value.branches, i, { ...branch, children }) })
                  }
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DialogueEditor(props: {
  value: Of<'dialogue'>
  voices: [string, string]
  onChange: (a: Answer) => void
}) {
  const { lines } = props.value
  const set = (next: typeof lines) => props.onChange({ kind: 'dialogue', lines: next })
  const nextVoice: 0 | 1 = lines.at(-1)?.voice === 0 ? 1 : 0
  return (
    <div className="dialogue">
      {[...lines, { voice: nextVoice, text: '' }].map((line, i) => (
        <div key={i} className={`line voice-${line.voice}`}>
          <div className="row">
            <strong>{props.voices[line.voice]}</strong>
            {i < lines.length && (
              <>
                <button
                  className="quiet small"
                  onClick={() => set(replaceAt(lines, i, { ...line, voice: line.voice ? 0 : 1 }))}
                >
                  Switch speaker
                </button>
                <RemoveButton label="Remove this line" onClick={() => set(removeAt(lines, i))} />
              </>
            )}
          </div>
          <textarea
            rows={2}
            aria-label={`${props.voices[line.voice]}, line ${i + 1}`}
            placeholder={i === lines.length ? 'Says…' : undefined}
            value={line.text}
            onChange={(e) => set(replaceAt(lines, i, { ...line, text: e.target.value }))}
          />
        </div>
      ))}
    </div>
  )
}

function TimelineEditor(props: {
  value: Of<'timeline'>
  whenLabel: string
  whatLabel: string
  onChange: (a: Answer) => void
}) {
  const { points } = props.value
  const set = (next: typeof points) => props.onChange({ kind: 'timeline', points: next })
  return (
    <ol className="timeline">
      {[...points, { when: '', what: '' }].map((p, i) => (
        <li key={i}>
          <input
            aria-label={`${props.whenLabel} ${i + 1}`}
            placeholder={props.whenLabel}
            value={p.when}
            onChange={(e) => set(replaceAt(points, i, { ...p, when: e.target.value }))}
          />
          <input
            aria-label={`${props.whatLabel} ${i + 1}`}
            placeholder={props.whatLabel}
            value={p.what}
            onChange={(e) => set(replaceAt(points, i, { ...p, what: e.target.value }))}
          />
          {i < points.length && (
            <RemoveButton
              label={`Remove ${p.what || p.when || 'blank line'}`}
              onClick={() => set(removeAt(points, i))}
            />
          )}
        </li>
      ))}
    </ol>
  )
}

function SortEditor(props: {
  value: Of<'sort'>
  thoughts: string[]
  onChange: (a: Answer) => void
}) {
  const { value, thoughts } = props
  const [popping, setPopping] = useState<{ key: number; text: string }[]>([])
  const nextKey = useRef(0)
  const status = useRef<HTMLParagraphElement>(null)
  const left = thoughts.filter((t) => !value.glue.includes(t) && !value.bubbles.includes(t))

  const place = (text: string, to: 'glue' | 'bubbles') => {
    const without = (items: string[]) => items.filter((t) => t !== text)
    const glue = without(value.glue)
    const bubbles = without(value.bubbles)
    props.onChange({
      kind: 'sort',
      glue: to === 'glue' ? [...glue, text] : glue,
      bubbles: to === 'bubbles' ? [...bubbles, text] : bubbles,
    })
    if (to === 'bubbles') setPopping((p) => [...p, { key: nextKey.current++, text }])
    // The button just pressed is about to disappear, so give keyboard focus somewhere to go.
    status.current?.focus()
  }
  const button = (text: string, to: 'glue' | 'bubbles', label: string) => (
    <button className="small" aria-label={`${label}: ${text}`} onClick={() => place(text, to)}>
      {label}
    </button>
  )

  if (thoughts.length === 0) {
    return <p className="note">Your list is empty. Go back a step to add some thoughts.</p>
  }
  return (
    <div className="sorter">
      <p className="note" role="status" tabIndex={-1} ref={status}>
        {left.length ? `${left.length} left to sort` : 'All sorted. You can still move them.'}
      </p>
      <ul className="plain">
        {left.map((t) => (
          <li key={t} className="row nowrap between">
            <span className="serif">{t}</span>
            <span className="row nowrap">
              {button(t, 'glue', 'Glue')}
              {button(t, 'bubbles', 'Bubble')}
            </span>
          </li>
        ))}
      </ul>
      <div className="air" aria-hidden="true">
        {popping.map((b) => (
          <span
            key={b.key}
            className="bubble"
            onAnimationEnd={() => setPopping((p) => p.filter((x) => x.key !== b.key))}
          >
            {b.text}
          </span>
        ))}
      </div>
      <section className="panel" aria-label="Glue">
        <h2>Glue</h2>
        {value.glue.length === 0 && <p className="note">Thoughts that stick will stay here.</p>}
        <ul className="plain">
          {value.glue.map((t) => (
            <li key={t} className="row nowrap between">
              <span className="serif">{t}</span>
              {button(t, 'bubbles', 'Move to bubbles')}
            </li>
          ))}
        </ul>
      </section>
      {value.bubbles.length > 0 && (
        <details>
          <summary>Popped bubbles ({value.bubbles.length})</summary>
          <ul className="plain">
            {value.bubbles.map((t) => (
              <li key={t} className="row nowrap between">
                <span className="serif">{t}</span>
                {button(t, 'glue', 'Move to glue')}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}

function ChooseEditor(props: {
  value: Of<'choose'>
  options: string[]
  many: boolean
  onChange: (a: Answer) => void
}) {
  const { items } = props.value
  const toggle = (text: string) => {
    const others = props.many ? items.filter((i) => i !== text) : []
    props.onChange({ kind: 'choose', items: items.includes(text) ? others : [...others, text] })
  }
  if (props.options.length === 0) {
    return (
      <p className="note">
        {props.many
          ? 'No bubbles to choose from. You can skip this step.'
          : 'Your list is empty. Go back a step to add to it.'}
      </p>
    )
  }
  return (
    <div className="chips">
      {props.options.map((text) => (
        <button
          key={text}
          className="chip"
          aria-pressed={items.includes(text)}
          onClick={() => toggle(text)}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export default function StepEditor(props: {
  step: Step
  value: Answer | undefined
  /** The items to work with, for steps that draw on an earlier one. */
  options?: string[]
  onChange: (answer: Answer) => void
}) {
  const { step, onChange, options = [] } = props
  // If an exercise's step changed kind after something was saved, start that step afresh.
  const value = props.value?.kind === step.kind ? props.value : blankAnswer(step.kind)

  if (step.kind === 'text' && value.kind === 'text') {
    return (
      <>
        {step.minutes && <Timer minutes={step.minutes} />}
        <textarea
          className="page"
          rows={9}
          aria-label={step.title}
          value={value.text}
          onChange={(e) => onChange({ kind: 'text', text: e.target.value })}
        />
      </>
    )
  }
  if (value.kind === 'feelings') return <FeelingPicker value={value} onChange={onChange} />
  if (value.kind === 'sort') {
    return <SortEditor value={value} thoughts={options} onChange={onChange} />
  }
  if (step.kind === 'choose' && value.kind === 'choose') {
    return (
      <ChooseEditor
        value={value}
        options={options}
        many={Boolean(step.affirmations)}
        onChange={onChange}
      />
    )
  }
  if (value.kind === 'body') return <BodyPicker value={value} onChange={onChange} />
  if (step.kind === 'dialogue' && value.kind === 'dialogue') {
    return <DialogueEditor value={value} voices={step.voices} onChange={onChange} />
  }

  return (
    <div onKeyDown={nextOnEnter}>
      {step.kind === 'list' && value.kind === 'list' && (
        <Lines
          items={value.items}
          label={step.title}
          placeholder={step.placeholder}
          onChange={(items) => onChange({ kind: 'list', items })}
        />
      )}
      {step.kind === 'cluster' && value.kind === 'cluster' && (
        <ClusterEditor value={value} placeholder={step.center} onChange={onChange} />
      )}
      {step.kind === 'timeline' && value.kind === 'timeline' && (
        <TimelineEditor
          value={value}
          whenLabel={step.whenLabel}
          whatLabel={step.whatLabel}
          onChange={onChange}
        />
      )}
      {step.kind === 'stems' && value.kind === 'stems' && (
        <div className="stems">
          {step.stems.map((stem, i) => (
            <label key={i}>
              {stem}
              <input
                value={value.answers[i] ?? ''}
                onChange={(e) =>
                  onChange({
                    kind: 'stems',
                    answers: step.stems.map((_, j) =>
                      j === i ? e.target.value : (value.answers[j] ?? '')
                    ),
                  })
                }
              />
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
