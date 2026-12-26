export type ThemeId =
  'thoughts' | 'feelings' | 'relationships' | 'decisions' | 'past' | 'integration'

export interface Theme {
  id: ThemeId
  name: string
  tagline: string
  description: string
}

interface StepBase {
  /** Must stay the same once people have written entries: answers are stored under it. */
  id: string
  title: string
  prompt: string
}

export type Step = StepBase &
  (
    | { kind: 'text'; minutes?: number }
    | { kind: 'list'; placeholder: string }
    | { kind: 'feelings' }
    | { kind: 'body' }
    | { kind: 'cluster'; center: string }
    | { kind: 'dialogue'; voices: [string, string] }
    | { kind: 'timeline'; whenLabel: string; whatLabel: string }
    | { kind: 'stems'; stems: string[] }
  )

export type StepKind = Step['kind']

export interface Exercise {
  id: string
  theme: ThemeId
  title: string
  summary: string
  minutes: number
  depth: 'Gentle' | 'Moderate' | 'Deep'
  /** The psychological rationale, shown to the writer under "Why this can help". */
  why: string
  /** Shown before starting, for exercises that can stir up strong feeling. */
  care?: string
  steps: Step[]
  /** The first reflection question, specific to this exercise. */
  reflection: string
}

export interface Branch {
  text: string
  children: string[]
}

export type Answer =
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'feelings'; words: string[] }
  | { kind: 'body'; marks: { area: string; sensation: string }[] }
  | { kind: 'cluster'; center: string; branches: Branch[] }
  | { kind: 'dialogue'; lines: { voice: 0 | 1; text: string }[] }
  | { kind: 'timeline'; points: { when: string; what: string }[] }
  | { kind: 'stems'; answers: string[] }

export type AfterFeeling = 'settled' | 'mixed' | 'stirred'

export interface Reflection {
  noticed: string
  familiar: string
  strength: string
  threads: string[]
  after?: AfterFeeling
}

export interface Entry {
  id: string
  kind: 'exercise' | 'daily'
  /** Set for exercise entries. */
  exerciseId?: string
  /** YYYY-MM-DD, set for daily entries. */
  date?: string
  createdAt: string
  updatedAt: string
  finished: boolean
  answers: Record<string, Answer>
  reflection: Reflection
  bookmarked: boolean
  links: string[]
  laterNotes: { at: string; text: string }[]
  sample?: boolean
}

/** Something worth keeping from an exercise. Shown alongside the daily journal. */
export interface Insight {
  id: string
  text: string
  createdAt: string
  entryId?: string
  sample?: boolean
}

export interface Topic {
  id: string
  text: string
  createdAt: string
  discussed: boolean
  entryId?: string
  sample?: boolean
}

export type Closeness = 'hardly' | 'somewhat' | 'mostly'

export interface Intention {
  id: string
  text: string
  nextStep: string
  createdAt: string
  /** YYYY-MM-DD */
  revisitOn?: string
  status: 'active' | 'complete' | 'released'
  checkIns: { at: string; closeness: Closeness; note: string }[]
  entryId?: string
  sample?: boolean
}

export interface AppData {
  version: 1
  entries: Entry[]
  insights: Insight[]
  topics: Topic[]
  intentions: Intention[]
}
