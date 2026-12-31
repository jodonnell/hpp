import { exerciseById } from '../content/exercises'
import { themeById } from '../content/themes'
import type { Answer, AppData, Entry, Reflection, Step, StepKind, ThemeId } from '../types'
import { addDays, formatDate, isDateKey, nowIso, todayKey } from './dates'

export const emptyReflection = (): Reflection => ({
  noticed: '',
  familiar: '',
  strength: '',
  threads: [],
})

/** The steps of a daily journal page. */
export const dailySteps: Step[] = [
  {
    id: 'page',
    kind: 'text',
    title: 'Today',
    prompt: 'Write freely. There is no right way to do this.',
  },
  {
    id: 'moment',
    kind: 'text',
    title: 'A moment worth keeping',
    prompt: 'Something small that was good, kind or steadying.',
  },
  {
    id: 'feelings',
    kind: 'feelings',
    title: 'Feelings today',
    prompt: 'Pick any words that fit.',
  },
]

export function newId(): string {
  // randomUUID is missing on plain-http pages other than localhost.
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function newEntry(fields: Pick<Entry, 'kind' | 'exerciseId' | 'date'>): Entry {
  const now = nowIso()
  return {
    id: fields.kind === 'daily' ? `daily-${fields.date}` : newId(),
    ...fields,
    createdAt: now,
    updatedAt: now,
    finished: fields.kind === 'daily',
    answers: {},
    reflection: emptyReflection(),
    bookmarked: false,
    links: [],
    laterNotes: [],
  }
}

export function blankAnswer(kind: StepKind): Answer {
  switch (kind) {
    case 'text':
      return { kind, text: '' }
    case 'list':
      return { kind, items: [] }
    case 'feelings':
      return { kind, words: [] }
    case 'body':
      return { kind, marks: [] }
    case 'cluster':
      return { kind, center: '', branches: [] }
    case 'dialogue':
      return { kind, lines: [] }
    case 'timeline':
      return { kind, points: [] }
    case 'stems':
      return { kind, answers: [] }
    case 'sort':
      return { kind, glue: [], bubbles: [] }
    case 'choose':
      return { kind, items: [] }
  }
}

export function stepsOf(entry: Entry): Step[] {
  if (entry.kind === 'daily') return dailySteps
  const exercise = exerciseById.get(entry.exerciseId ?? '')
  if (!exercise) return []
  const retired = exercise.retiredSteps?.filter((s) => answerText(entry.answers[s.id], s)) ?? []
  return [...exercise.steps, ...retired]
}

const unique = (items: string[]) => [...new Set(items)]

/** What a sort or choose step has to work with, given the answer to the step it draws on. */
export function optionsFrom(source: Answer | undefined): string[] {
  if (source?.kind === 'list') return unique(source.items.filter((i) => i.trim()))
  if (source?.kind === 'sort') return source.bubbles
  return []
}

/**
 * Saves one step's answer and keeps the steps that draw on it in line: rewording a listed
 * item carries through to where it was sorted or chosen, and removing it removes it there.
 */
export function withAnswer(
  steps: Step[],
  answers: Entry['answers'],
  id: string,
  next: Answer
): Entry['answers'] {
  const before = answers[id]
  const reworded = new Map<string, string>()
  if (before?.kind === 'list' && next.kind === 'list' && before.items.length === next.items.length)
    before.items.forEach((old, i) => {
      if (old !== next.items[i]) reworded.set(old, next.items[i])
    })
  const out = { ...answers, [id]: next }
  for (const step of steps) {
    if (step.kind !== 'sort' && step.kind !== 'choose') continue
    const options = optionsFrom(out[step.from])
    const keep = (items: string[]) =>
      unique(items.map((i) => reworded.get(i) ?? i)).filter((i) => options.includes(i))
    const answer = out[step.id]
    if (answer?.kind === 'sort') {
      out[step.id] = { kind: 'sort', glue: keep(answer.glue), bubbles: keep(answer.bubbles) }
    } else if (answer?.kind === 'choose') {
      out[step.id] = { kind: 'choose', items: keep(answer.items) }
    }
  }
  return out
}

/** The step where one listed item is picked to work on, if the exercise has one. */
const focusStep = (entry: Entry) =>
  exerciseById
    .get(entry.exerciseId ?? '')
    ?.steps.find((s) => s.kind === 'choose' && !s.affirmations)

/** The one listed item this entry works on, such as a rule from the rulebook. */
export function focusOf(entry: Entry): string | undefined {
  const answer = entry.answers[focusStep(entry)?.id ?? '']
  return answer?.kind === 'choose' ? answer.items[0] : undefined
}

/** Listed items that no entry for the same exercise has worked on yet. */
export function unexplored(entry: Entry, entries: Entry[]): string[] {
  const step = focusStep(entry)
  if (step?.kind !== 'choose') return []
  const done = entries.filter((e) => e.exerciseId === entry.exerciseId).map(focusOf)
  return optionsFrom(entry.answers[step.from]).filter((i) => !done.includes(i))
}

/** A new entry with the same list, ready to work on another item from it. */
export function continueWith(entry: Entry, item: string): Entry {
  const next = newEntry({ kind: 'exercise', exerciseId: entry.exerciseId })
  const step = focusStep(entry)
  if (step?.kind !== 'choose') return next
  return {
    ...next,
    answers: {
      [step.from]: entry.answers[step.from],
      [step.id]: { kind: 'choose', items: [item] },
    },
  }
}

/** Thoughts the writer marked to practice, newest first, each shown once. */
export function collectAffirmations(entries: Entry[]): { text: string; entry: Entry }[] {
  const found = new Map<string, Entry>()
  for (const entry of [...entries].sort(newestFirst)) {
    for (const step of stepsOf(entry)) {
      const answer = entry.answers[step.id]
      if (step.kind !== 'choose' || !step.affirmations || answer?.kind !== 'choose') continue
      for (const text of answer.items) if (!found.has(text)) found.set(text, entry)
    }
  }
  return [...found].map(([text, entry]) => ({ text, entry }))
}

export function themeOf(entry: Entry): ThemeId | undefined {
  return exerciseById.get(entry.exerciseId ?? '')?.theme
}

export function titleOf(entry: Entry): string {
  if (entry.kind === 'daily') return 'Daily journal'
  return exerciseById.get(entry.exerciseId ?? '')?.title ?? 'Exercise no longer available'
}

/** The day the entry belongs to, for sorting and display. */
export const dayOf = (entry: Entry) => entry.date ?? entry.createdAt

const sortTime = (e: Entry) =>
  e.date ? new Date(`${e.date}T12:00:00`).getTime() : new Date(e.createdAt).getTime()
export const newestFirst = (a: Entry, b: Entry) => sortTime(b) - sortTime(a)

export function answerText(answer: Answer | undefined, step?: Step): string {
  if (!answer) return ''
  const lines = (items: string[]) => items.filter((s) => s.trim()).join('\n')
  switch (answer.kind) {
    case 'text':
      return answer.text.trim()
    case 'list':
    case 'choose':
      return lines(answer.items.map((i) => (i.trim() ? `- ${i}` : '')))
    case 'feelings':
      return answer.words.join(', ')
    case 'body':
      return lines(answer.marks.map((m) => (m.sensation ? `${m.area}: ${m.sensation}` : m.area)))
    case 'cluster': {
      const branches = answer.branches
        .filter((b) => b.text.trim() || b.children.some((c) => c.trim()))
        .map((b) => {
          const kids = b.children.filter((c) => c.trim())
          return `- ${b.text}${kids.length ? `: ${kids.join('; ')}` : ''}`
        })
      return lines([answer.center, ...branches])
    }
    case 'dialogue': {
      const voices = step?.kind === 'dialogue' ? step.voices : ['A', 'B']
      return lines(answer.lines.map((l) => (l.text.trim() ? `${voices[l.voice]}: ${l.text}` : '')))
    }
    case 'timeline':
      return lines(answer.points.map((p) => [p.when, p.what].filter((s) => s.trim()).join(' — ')))
    case 'stems': {
      const stems = step?.kind === 'stems' ? step.stems : []
      return lines(answer.answers.map((a, i) => (a?.trim() ? `${stems[i] ?? ''} ${a}`.trim() : '')))
    }
    case 'sort':
      return lines([
        answer.glue.length ? `Glue: ${answer.glue.join('; ')}` : '',
        answer.bubbles.length ? `Bubbles: ${answer.bubbles.join('; ')}` : '',
      ])
  }
}

export function hasReflection(entry: Entry): boolean {
  const r = entry.reflection
  return Boolean(r.noticed.trim() || r.familiar.trim() || r.strength.trim() || r.threads.length)
}

export function hasWriting(entry: Entry): boolean {
  return Object.values(entry.answers).some((a) => answerText(a)) || hasReflection(entry)
}

export function writingText(entry: Entry): string {
  return stepsOf(entry)
    .map((step) => {
      const text = answerText(entry.answers[step.id], step)
      return text && `${step.title}\n${text}`
    })
    .filter(Boolean)
    .join('\n\n')
}

export function excerpt(entry: Entry, length = 150): string {
  // What was sorted or chosen tells repeat sittings apart better than the list it came from.
  const isPick = (s: Step) => s.kind === 'sort' || s.kind === 'choose'
  const first = [...stepsOf(entry)]
    .sort((a, b) => Number(isPick(b)) - Number(isPick(a)))
    .map((s) => answerText(entry.answers[s.id], s))
    .find(Boolean)
  const text = (first ?? entry.reflection.noticed)
    .replace(/^- /, '')
    .replace(/\n- /g, '; ')
    .replace(/\s+/g, ' ')
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text
}

export function matches(entry: Entry, query: string): boolean {
  const haystack = [
    titleOf(entry),
    writingText(entry),
    ...Object.values(entry.reflection).flat(),
    ...entry.laterNotes.map((n) => n.text),
  ]
    .join(' ')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word))
}

export interface Thread {
  name: string
  entries: Entry[]
}

/** Threads named in reflections, most frequent first. Case is ignored when grouping. */
export function collectThreads(entries: Entry[]): Thread[] {
  const map = new Map<string, Thread>()
  for (const entry of [...entries].sort(newestFirst)) {
    for (const key of new Set(entry.reflection.threads.map((t) => t.trim().toLowerCase()))) {
      if (!key) continue
      const thread = map.get(key) ?? { name: key, entries: [] }
      thread.entries.push(entry)
      map.set(key, thread)
    }
  }
  return [...map.values()].sort(
    (a, b) => b.entries.length - a.entries.length || a.name.localeCompare(b.name)
  )
}

/** Entries from the last `days` days (0 means all of them). */
export function withinDays(entries: Entry[], days: number): Entry[] {
  if (!days) return entries
  const start = new Date(`${addDays(todayKey(), -days)}T00:00:00`).getTime()
  return entries.filter((e) => sortTime(e) >= start)
}

/** Plain text of many reflections, for someone (or an AI) to read for patterns. */
export function buildDigest(
  data: AppData,
  entries: Entry[],
  options: { includeWriting: boolean; includeInsights: boolean }
): string {
  const chosen = entries.filter(hasReflection).sort((a, b) => newestFirst(b, a))
  const out = [
    '# Journal reflections to review',
    '',
    'These are reflections I wrote after journaling. Please read across all of them and tell me:',
    '',
    '1. Which themes or patterns recur, with the dates and my own words that show each one.',
    '2. How anything has shifted over time.',
    '3. Which strengths and resources keep appearing.',
    '4. Two or three open questions I could explore in writing or bring to therapy.',
    '',
    'Please offer these as possibilities, not conclusions. Don’t diagnose me, and say so if there isn’t enough here to tell.',
  ]
  for (const entry of chosen) {
    const theme = themeOf(entry)
    const r = entry.reflection
    out.push(
      '',
      `## ${formatDate(dayOf(entry))}: ${titleOf(entry)}${theme ? ` (${themeById[theme].name})` : ''}`
    )
    const add = (label: string, text: string) => {
      if (text.trim()) out.push('', `**${label}** ${text.trim()}`)
    }
    add('What I noticed:', r.noticed)
    add('Where it feels familiar:', r.familiar)
    add('What helped or was good:', r.strength)
    add('Threads:', r.threads.join(', '))
    if (r.after) add('Afterward I felt:', afterLabels[r.after].toLowerCase())
    if (options.includeWriting) add('The writing itself:', `\n\n${writingText(entry)}`)
  }
  if (options.includeInsights) {
    const ids = new Set(chosen.map((e) => e.id))
    const insights = data.insights.filter((i) => !i.entryId || ids.has(i.entryId))
    if (insights.length) {
      out.push('', '## Insights I kept', '')
      for (const i of insights) out.push(`- ${formatDate(i.createdAt)}: ${i.text}`)
    }
  }
  return out.join('\n')
}

export const afterLabels = {
  settled: 'Settled',
  mixed: 'A bit of both',
  stirred: 'Stirred up',
} as const

export function dueIntentions(data: AppData) {
  const today = todayKey()
  return data.intentions.filter(
    (i) => i.status === 'active' && isDateKey(i.revisitOn) && i.revisitOn <= today
  )
}
