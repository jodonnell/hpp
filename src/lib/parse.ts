import type { Answer, AppData, Entry, Insight, Intention, Topic } from '../types'
import { isDateKey } from './dates'
import { emptyReflection } from './entries'

/**
 * Turns saved or imported JSON into data the app can rely on. Anything malformed is dropped
 * or replaced with a blank, so one bad record can't make the whole journal unreadable.
 */

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown) => (typeof v === 'string' ? v : '')
const optStr = (v: unknown) => (typeof v === 'string' && v ? v : undefined)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const strs = (v: unknown) => list(v).filter((x): x is string => typeof x === 'string')
const objs = (v: unknown) => list(v).filter(isObj)
const iso = (v: unknown) =>
  typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : new Date(0).toISOString()
const oneOf = <T extends string>(v: unknown, options: readonly T[]) => options.find((o) => o === v)

function answer(v: unknown): Answer | undefined {
  if (!isObj(v)) return undefined
  switch (v.kind) {
    case 'text':
      return { kind: 'text', text: str(v.text) }
    case 'list':
      return { kind: 'list', items: strs(v.items) }
    case 'feelings':
      return { kind: 'feelings', words: strs(v.words) }
    case 'body':
      return {
        kind: 'body',
        marks: objs(v.marks).map((m) => ({ area: str(m.area), sensation: str(m.sensation) })),
      }
    case 'cluster':
      return {
        kind: 'cluster',
        center: str(v.center),
        branches: objs(v.branches).map((b) => ({ text: str(b.text), children: strs(b.children) })),
      }
    case 'dialogue':
      return {
        kind: 'dialogue',
        lines: objs(v.lines).map((l) => ({ voice: l.voice === 1 ? 1 : 0, text: str(l.text) })),
      }
    case 'timeline':
      return {
        kind: 'timeline',
        points: objs(v.points).map((p) => ({ when: str(p.when), what: str(p.what) })),
      }
    case 'stems':
      // Positions matter here, so blanks are kept.
      return { kind: 'stems', answers: list(v.answers).map(str) }
    case 'sort':
      return { kind: 'sort', glue: strs(v.glue), bubbles: strs(v.bubbles) }
    case 'choose':
      return { kind: 'choose', items: strs(v.items) }
    default:
      return undefined
  }
}

function entry(v: Obj): Entry | undefined {
  const kind = oneOf(v.kind, ['exercise', 'daily'])
  if (!str(v.id) || !kind) return undefined
  if (kind === 'daily' && !isDateKey(v.date)) return undefined
  const r = isObj(v.reflection) ? v.reflection : {}
  const answers: Entry['answers'] = {}
  for (const [key, value] of Object.entries(isObj(v.answers) ? v.answers : {})) {
    const parsed = answer(value)
    if (parsed) answers[key] = parsed
  }
  return {
    id: str(v.id),
    kind,
    exerciseId: kind === 'exercise' ? str(v.exerciseId) : undefined,
    date: kind === 'daily' ? str(v.date) : undefined,
    createdAt: iso(v.createdAt),
    updatedAt: iso(v.updatedAt),
    finished: v.finished === true,
    answers,
    reflection: {
      ...emptyReflection(),
      noticed: str(r.noticed),
      familiar: str(r.familiar),
      strength: str(r.strength),
      threads: strs(r.threads),
      after: oneOf(r.after, ['settled', 'mixed', 'stirred']),
    },
    bookmarked: v.bookmarked === true,
    links: strs(v.links),
    laterNotes: objs(v.laterNotes).map((n) => ({ at: iso(n.at), text: str(n.text) })),
    sample: v.sample === true || undefined,
  }
}

const common = (v: Obj) => ({
  id: str(v.id),
  text: str(v.text),
  createdAt: iso(v.createdAt),
  entryId: optStr(v.entryId),
  sample: v.sample === true || undefined,
})
const usable = (v: { id: string; text: string }) => Boolean(v.id && v.text)

/** Returns undefined when the value isn't a journal at all. */
export function parseData(raw: unknown): AppData | undefined {
  if (!isObj(raw) || raw.version !== 1 || !Array.isArray(raw.entries)) return undefined
  return {
    version: 1,
    entries: objs(raw.entries)
      .map(entry)
      .filter((e) => e !== undefined),
    insights: objs(raw.insights)
      .map((v): Insight => common(v))
      .filter(usable),
    topics: objs(raw.topics)
      .map((v): Topic => ({ ...common(v), discussed: v.discussed === true }))
      .filter(usable),
    intentions: objs(raw.intentions)
      .map((v): Intention => ({
        ...common(v),
        nextStep: str(v.nextStep),
        revisitOn: isDateKey(v.revisitOn) ? v.revisitOn : undefined,
        status: oneOf(v.status, ['active', 'complete', 'released']) ?? 'active',
        checkIns: objs(v.checkIns).map((c) => ({
          at: iso(c.at),
          closeness: oneOf(c.closeness, ['hardly', 'somewhat', 'mostly']) ?? 'somewhat',
          note: str(c.note),
        })),
      }))
      .filter(usable),
  }
}
