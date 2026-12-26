import { useSyncExternalStore } from 'react'
import type { AppData, Entry, Insight, Intention, Topic } from '../types'
import { nowIso } from './dates'
import { newId } from './entries'
import { parseData } from './parse'
import { sampleData } from './sample'

/**
 * The whole journal lives in this browser's localStorage. Nothing is sent anywhere.
 * `load` and `write` are the only functions that touch storage.
 */
const KEY = 'stepping-stones:v1'
const DAMAGED_KEY = 'stepping-stones:damaged'

interface Snapshot {
  data: AppData
  /** Set when the browser refused to save, so the writer can be told. */
  saveFailed: boolean
}

export const emptyData = (): AppData => ({
  version: 1,
  entries: [],
  insights: [],
  topics: [],
  intentions: [],
})

function load(): AppData {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
    if (raw === null) return sampleData()
    const parsed = parseData(JSON.parse(raw))
    if (parsed) return parsed
  } catch {
    // Unreadable: fall through and set the original aside.
  }
  if (raw !== null) {
    try {
      localStorage.setItem(DAMAGED_KEY, raw)
    } catch {
      // Storage is unavailable, so there is nowhere to keep a copy.
    }
  }
  return emptyData()
}

let snapshot: Snapshot = { data: load(), saveFailed: false }
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

function write(data: AppData) {
  let saveFailed = false
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    saveFailed = true
  }
  snapshot = { data, saveFailed }
  notify()
}

export function reload() {
  snapshot = { data: load(), saveFailed: false }
  notify()
}

function subscribe(listener: () => void) {
  // Keeps a second open tab from overwriting this one's writing with an old copy.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) reload()
  }
  listeners.add(listener)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export const getData = () => snapshot.data
export const useSnapshot = () => useSyncExternalStore(subscribe, () => snapshot)
export const useData = () => useSnapshot().data

const change = (patch: Partial<AppData>) => write({ ...snapshot.data, ...patch })

export function addEntry(entry: Entry) {
  change({ entries: [...snapshot.data.entries, entry] })
}

/** Editing a sample entry makes it the writer's own, so clearing samples won't remove it. */
export function updateEntry(id: string, patch: Partial<Entry>) {
  change({
    entries: snapshot.data.entries.map((e) =>
      e.id === id ? { ...e, ...patch, sample: undefined, updatedAt: nowIso() } : e
    ),
  })
}

export function removeEntry(id: string) {
  const { entries, insights, topics, intentions } = snapshot.data
  const unlink = <T extends { entryId?: string }>(items: T[]) =>
    items.map((i) => (i.entryId === id ? { ...i, entryId: undefined } : i))
  change({
    entries: entries
      .filter((e) => e.id !== id)
      .map((e) => (e.links.includes(id) ? { ...e, links: e.links.filter((l) => l !== id) } : e)),
    insights: unlink(insights),
    topics: unlink(topics),
    intentions: unlink(intentions),
  })
}

/** Links run both ways, so each entry shows the other. */
export function setLink(a: string, b: string, linked: boolean) {
  const apply = (e: Entry, other: string): Entry => ({
    ...e,
    links: linked ? [...new Set([...e.links, other])] : e.links.filter((l) => l !== other),
  })
  change({
    entries: snapshot.data.entries.map((e) =>
      e.id === a ? apply(e, b) : e.id === b ? apply(e, a) : e
    ),
  })
}

export function addInsight(text: string, entryId?: string) {
  const item: Insight = { id: newId(), text, entryId, createdAt: nowIso() }
  change({ insights: [...snapshot.data.insights, item] })
}

export function removeInsight(id: string) {
  change({ insights: snapshot.data.insights.filter((i) => i.id !== id) })
}

export function addTopic(text: string, entryId?: string) {
  const item: Topic = { id: newId(), text, entryId, createdAt: nowIso(), discussed: false }
  change({ topics: [...snapshot.data.topics, item] })
}

export function updateTopic(id: string, patch: Partial<Topic>) {
  change({
    topics: snapshot.data.topics.map((t) =>
      t.id === id ? { ...t, ...patch, sample: undefined } : t
    ),
  })
}

export function removeTopic(id: string) {
  change({ topics: snapshot.data.topics.filter((t) => t.id !== id) })
}

export function addIntention(
  fields: Pick<Intention, 'text' | 'entryId'> & Partial<Pick<Intention, 'nextStep' | 'revisitOn'>>
) {
  const item: Intention = {
    nextStep: '',
    ...fields,
    id: newId(),
    createdAt: nowIso(),
    status: 'active',
    checkIns: [],
  }
  change({ intentions: [...snapshot.data.intentions, item] })
}

export function updateIntention(id: string, patch: Partial<Intention>) {
  change({
    intentions: snapshot.data.intentions.map((i) =>
      i.id === id ? { ...i, ...patch, sample: undefined } : i
    ),
  })
}

export function removeIntention(id: string) {
  change({ intentions: snapshot.data.intentions.filter((i) => i.id !== id) })
}

export function hasSamples(data: AppData): boolean {
  return [data.entries, data.insights, data.topics, data.intentions].some((items) =>
    items.some((i) => i.sample)
  )
}

export function clearSamples() {
  const own = <T extends { sample?: boolean }>(items: T[]) => items.filter((i) => !i.sample)
  const { entries, insights, topics, intentions } = snapshot.data
  const kept = own(entries)
  const ids = new Set(kept.map((e) => e.id))
  const relink = <T extends { entryId?: string }>(items: T[]) =>
    items.map((i) => (i.entryId && !ids.has(i.entryId) ? { ...i, entryId: undefined } : i))
  change({
    entries: kept.map((e) => ({ ...e, links: e.links.filter((l) => ids.has(l)) })),
    insights: relink(own(insights)),
    topics: relink(own(topics)),
    intentions: relink(own(intentions)),
  })
}

/** Adds the sample entries without touching anything the writer has written. */
export const restoreSamples = () => merge(sampleData(), 'keep')

export function eraseEverything() {
  try {
    localStorage.removeItem(DAMAGED_KEY)
  } catch {
    // Nothing to remove if storage is unavailable.
  }
  write(emptyData())
}

function merge(incoming: AppData, onClash: 'keep' | 'newest') {
  const current = snapshot.data
  const join = <T extends { id: string }>(mine: T[], theirs: T[], pick: (a: T, b: T) => T) => {
    const map = new Map(mine.map((i) => [i.id, i]))
    for (const item of theirs) {
      const existing = map.get(item.id)
      map.set(item.id, existing ? pick(existing, item) : item)
    }
    return [...map.values()]
  }
  const keepMine = <T>(a: T) => a
  write({
    version: 1,
    entries: join(current.entries, incoming.entries, (a, b) =>
      onClash === 'newest' && b.updatedAt > a.updatedAt ? b : a
    ),
    insights: join(current.insights, incoming.insights, keepMine),
    topics: join(current.topics, incoming.topics, keepMine),
    intentions: join(current.intentions, incoming.intentions, keepMine),
  })
}

/** Returns how many entries the backup held, or undefined if the file isn't a backup. */
export function importBackup(json: string): number | undefined {
  try {
    const parsed = parseData(JSON.parse(json))
    if (!parsed) return undefined
    merge(parsed, 'newest')
    return parsed.entries.length
  } catch {
    return undefined
  }
}
