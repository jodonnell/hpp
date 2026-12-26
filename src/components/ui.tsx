import { useState, type FormEvent, type ReactNode } from 'react'
import { themeById } from '../content/themes'
import { formatDate } from '../lib/dates'
import { dayOf, excerpt, themeOf, titleOf } from '../lib/entries'
import type { Entry, ThemeId } from '../types'

export function ThemeTag({ theme }: { theme?: ThemeId }) {
  if (!theme) return <span className="tag daily">Daily journal</span>
  return <span className={`tag ${theme}`}>{themeById[theme].name}</span>
}

export function EntryCard({ entry }: { entry: Entry }) {
  const theme = themeOf(entry)
  return (
    <a className="card entry-card" href={`#/entry/${entry.id}`}>
      <span className="row">
        <ThemeTag theme={theme} />
        <time>{formatDate(dayOf(entry))}</time>
        {!entry.finished && <span className="note">Unfinished</span>}
        {entry.bookmarked && <span className="note">Bookmarked</span>}
      </span>
      {theme && <strong>{titleOf(entry)}</strong>}
      <span className="excerpt">{excerpt(entry) || 'Nothing written yet'}</span>
    </a>
  )
}

/** Asks once more, in place, before doing something that can't be undone. */
export function ConfirmButton(props: {
  label: string
  question: string
  confirm: string
  onConfirm: () => void
}) {
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <button className="quiet" onClick={() => setAsking(true)}>
        {props.label}
      </button>
    )
  }
  return (
    <span className="confirm" role="group" aria-label={props.question}>
      <span>{props.question}</span>
      <button
        className="danger"
        autoFocus
        onClick={() => {
          setAsking(false)
          props.onConfirm()
        }}
      >
        {props.confirm}
      </button>
      <button className="quiet" onClick={() => setAsking(false)}>
        Cancel
      </button>
    </span>
  )
}

/** A one-line "write it and add it" form, with the things already added beneath. */
export function QuickAdd(props: {
  id: string
  label: string
  hint?: string
  button: string
  added?: { id: string; text: string }[]
  onAdd: (text: string) => void
}) {
  const [text, setText] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    props.onAdd(text.trim())
    setText('')
  }
  return (
    <form className="quick-add" onSubmit={submit}>
      <label htmlFor={props.id}>{props.label}</label>
      {props.hint && <p className="note">{props.hint}</p>}
      <div className="row nowrap">
        <input id={props.id} value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit">{props.button}</button>
      </div>
      {props.added && props.added.length > 0 && (
        <ul className="added">
          {props.added.map((a) => (
            <li key={a.id}>{a.text}</li>
          ))}
        </ul>
      )}
    </form>
  )
}

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {children}
    </header>
  )
}

export function NotFound() {
  return (
    <PageHead title="That page isn’t here">
      <p>
        It may have been deleted, or it may belong to a different browser.{' '}
        <a href="#/writing">Go to your writing</a>
      </p>
    </PageHead>
  )
}
