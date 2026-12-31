import { act, fireEvent, render, screen, within } from '@testing-library/react'
import App from '../../src/App'
import { exerciseById, exercises } from '../../src/content/exercises'
import { doorways, themes } from '../../src/content/themes'
import { addDays, isDateKey, todayKey } from '../../src/lib/dates'
import { buildDigest, collectThreads } from '../../src/lib/entries'
import { parseData } from '../../src/lib/parse'
import { sampleData } from '../../src/lib/sample'
import {
  addInsight,
  clearSamples,
  emptyData,
  eraseEverything,
  getData,
  importBackup,
  reload,
  removeEntry,
  restoreSamples,
  setLink,
  updateEntry,
} from '../../src/lib/store'

const KEY = 'stepping-stones:v1'

function visit(path: string) {
  act(() => {
    window.location.hash = `#/${path}`
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}
const type = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } })

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
  window.scrollTo = () => {}
  eraseEverything()
})

describe('exercise content', () => {
  it('has unique ids, unique steps, and three or more exercises per theme', () => {
    expect(exerciseById.size).toBe(exercises.length)
    for (const e of exercises) {
      expect(new Set(e.steps.map((s) => s.id)).size).toBe(e.steps.length)
    }
    for (const t of themes) {
      expect(exercises.filter((e) => e.theme === t.id).length).toBeGreaterThanOrEqual(3)
    }
  })

  it('points every doorway at a real exercise', () => {
    for (const d of doorways) expect(exerciseById.has(d.exerciseId)).toBe(true)
  })
})

describe('storage', () => {
  it('round-trips the sample journal without losing anything', () => {
    const sample = JSON.parse(JSON.stringify(sampleData()))
    expect(JSON.parse(JSON.stringify(parseData(sample)))).toEqual(sample)
  })

  it('drops malformed records but keeps the good ones', () => {
    const good = sampleData().entries[0]
    const parsed = parseData({ version: 1, entries: [null, { id: 'x' }, good], topics: 'no' })
    expect(parsed?.entries.map((e) => e.id)).toEqual([good.id])
    expect(parsed?.topics).toEqual([])
    expect(parseData({ hello: 'world' })).toBeUndefined()
  })

  it('sets unreadable data aside instead of destroying it', () => {
    localStorage.setItem(KEY, '{broken')
    reload()
    expect(getData()).toEqual(emptyData())
    expect(localStorage.getItem('stepping-stones:damaged')).toBe('{broken')
  })

  it('rejects files that are not backups and leaves the journal alone', () => {
    addInsight('keep me')
    expect(importBackup('not json')).toBeUndefined()
    expect(importBackup('{}')).toBeUndefined()
    expect(getData().insights).toHaveLength(1)
  })

  it('keeps the newer copy of an entry when restoring an old backup', () => {
    restoreSamples()
    const backup = JSON.stringify(getData())
    const id = getData().entries[0].id
    updateEntry(id, { bookmarked: true })
    importBackup(backup)
    expect(getData().entries.find((e) => e.id === id)?.bookmarked).toBe(true)
  })

  it('clears samples but keeps anything the writer edited', () => {
    restoreSamples()
    const id = getData().entries[1].id
    updateEntry(id, { bookmarked: true })
    addInsight('mine')
    clearSamples()
    expect(getData().entries.map((e) => e.id)).toEqual([id])
    expect(getData().insights.map((i) => i.text)).toEqual(['mine'])
  })

  it('links both ways, and tidies up when an entry is deleted', () => {
    restoreSamples()
    const [a, b] = getData().entries.map((e) => e.id)
    const links = (id: string) => getData().entries.find((e) => e.id === id)?.links
    setLink(a, b, true)
    expect(links(a)).toContain(b)
    expect(links(b)).toContain(a)
    removeEntry(a)
    expect(links(b)).not.toContain(a)
    expect(getData().topics.some((t) => t.entryId === a)).toBe(false)
  })
})

describe('patterns', () => {
  it('groups threads by frequency, ignoring case', () => {
    const entries = sampleData().entries
    entries[1].reflection.threads.push('Rest')
    const threads = collectThreads(entries)
    expect(threads[0].name).toBe('being the capable one')
    expect(threads.find((t) => t.name === 'rest')?.entries).toHaveLength(3)
  })

  it('leaves the full writing out of the digest unless asked', () => {
    const data = sampleData()
    const secret = 'Nobody sat down until the counters were done'
    const brief = buildDigest(data, data.entries, { includeWriting: false, includeInsights: true })
    expect(brief).toContain('The rules are all about other people being comfortable')
    expect(brief).toContain('Insights I kept')
    expect(brief).not.toContain(secret)
    const full = buildDigest(data, data.entries, { includeWriting: true, includeInsights: false })
    expect(full).toContain(secret)
    expect(full).not.toContain('Insights I kept')
  })
})

describe('dates', () => {
  it('steps across month ends and rejects impossible dates', () => {
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01')
    expect(isDateKey('2026-02-30')).toBe(false)
  })
})

describe('app', () => {
  it('offers all six themes on the home page', () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Themes' })
    expect(within(nav).getAllByRole('link')).toHaveLength(6)
  })

  it('grows moss only on the stones that have been written on', () => {
    act(restoreSamples)
    const { container } = render(<App />)
    expect(screen.getByRole('link', { name: /^Thoughts.*2 pieces of writing/ })).toBeInTheDocument()
    expect(container.querySelector('.stone-1 .moss')).toBeInTheDocument()
    expect(container.querySelector('.stone-4 .moss')).not.toBeInTheDocument()
  })

  it('carries an insight from an exercise into the daily journal', () => {
    render(<App />)
    visit('exercise/insight-to-step')
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }))
    const id = getData().entries[0].id
    visit(`write/${id}/1`)
    type(screen.getByRole('textbox', { name: 'The insight' }), 'I rush when I am scared')
    visit(`write/${id}/4`)
    type(screen.getByLabelText('Keep an insight'), 'Rushing means fear')
    fireEvent.click(screen.getByRole('button', { name: 'Keep' }))
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }))
    expect(getData().entries[0].finished).toBe(true)

    visit('journal')
    expect(screen.getByText('Rushing means fear')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Write about this' }))
    const page = getData().entries.find((e) => e.date === todayKey())?.answers.page
    expect(page).toEqual({ kind: 'text', text: '“Rushing means fear”\n\n' })
  })

  it('saves the daily page as it is typed, and creates only one page a day', () => {
    render(<App />)
    visit('journal')
    expect(getData().entries).toHaveLength(0)
    type(screen.getByRole('textbox', { name: 'Today' }), 'Hello')
    type(screen.getByRole('textbox', { name: 'Today' }), 'Hello again')
    fireEvent.click(screen.getByRole('button', { name: 'curious' }))
    expect(getData().entries).toHaveLength(1)
    expect(localStorage.getItem(KEY)).toContain('Hello again')
  })

  it('renders every exercise step', () => {
    render(<App />)
    for (const e of exercises) {
      visit(`exercise/${e.id}`)
      fireEvent.click(screen.getByRole('button', { name: 'Begin' }))
      const { id } = getData().entries.at(-1)!
      for (const [i, step] of e.steps.entries()) {
        visit(`write/${id}/${i + 1}`)
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(step.title)
      }
    }
  })

  it('renders each page with sample data, and survives unknown addresses', () => {
    act(restoreSamples)
    render(<App />)
    for (const path of [
      '',
      'exercises',
      'writing',
      'reflections/rest',
      'integration',
      'settings',
    ]) {
      visit(path)
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    }
    for (const e of getData().entries) {
      visit(`entry/${e.id}`)
      expect(screen.getByRole('heading', { name: 'Reflection' })).toBeInTheDocument()
    }
    for (const path of ['nope', 'entry/nope', 'write/nope/2', 'exercise/nope']) {
      visit(path)
      expect(screen.getByText('That page isn’t here')).toBeInTheDocument()
    }
  })

  it('sorts thoughts into glue and bubbles, and keeps marked bubbles as affirmations', () => {
    render(<App />)
    visit('exercise/self-beliefs')
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }))
    const { id } = getData().entries[0]
    visit(`write/${id}/1`)
    type(screen.getByLabelText('List the thoughts 1'), 'I am funny')
    type(screen.getByLabelText('List the thoughts 2'), 'I am late')
    visit(`write/${id}/2`)
    fireEvent.click(screen.getByRole('button', { name: 'Bubble: I am funny' }))
    fireEvent.click(screen.getByRole('button', { name: 'Glue: I am late' }))
    expect(screen.getByRole('status')).toHaveTextContent('All sorted')
    visit(`write/${id}/3`)
    expect(screen.queryByRole('button', { name: 'I am late' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'I am funny' }))

    // Rewording a thought keeps its place; removing one clears it everywhere.
    visit(`write/${id}/1`)
    type(screen.getByLabelText('List the thoughts 1'), 'I am very funny')
    fireEvent.click(screen.getByRole('button', { name: 'Remove I am late' }))
    expect(getData().entries[0].answers.sorted).toEqual({
      kind: 'sort',
      glue: [],
      bubbles: ['I am very funny'],
    })
    act(reload)
    visit('journal')
    expect(screen.getByRole('heading', { name: 'Affirmations to practice' })).toBeInTheDocument()
    expect(screen.getByText('I am very funny')).toBeInTheDocument()
  })

  it('still shows answers to steps an exercise no longer has', () => {
    render(<App />)
    visit('exercise/self-beliefs')
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }))
    const { id } = getData().entries[0]
    act(() => updateEntry(id, { answers: { fair: { kind: 'text', text: 'I try hard' } } }))
    visit(`entry/${id}`)
    expect(screen.getByText('I try hard')).toBeInTheDocument()
  })

  it('explores the other rules one at a time, each on its own connected page', () => {
    act(restoreSamples)
    render(<App />)
    visit('entry/sample-the-rulebook')
    const done = 'I should finish everything before I rest'
    const other = 'I should be the one who stays calm'
    expect(screen.queryByRole('button', { name: done })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: other }))
    const next = getData().entries.at(-1)!
    expect(next.links).toEqual(['sample-the-rulebook'])
    visit(`write/${next.id}/3`)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Whose voice is it?')
    expect(screen.getByText(other)).toBeInTheDocument()
    visit('entry/sample-the-rulebook')
    expect(screen.queryByRole('button', { name: other })).not.toBeInTheDocument()
  })

  it('offers a later note only once the day of writing has passed', () => {
    act(restoreSamples)
    render(<App />)
    const heading = () => screen.queryByRole('heading', { name: 'Coming back to this' })
    visit('entry/sample-the-rulebook')
    expect(heading()).toBeInTheDocument()
    visit('exercise/self-beliefs')
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }))
    visit(`entry/${getData().entries.at(-1)!.id}`)
    expect(heading()).not.toBeInTheDocument()
  })

  it('finds entries by search', () => {
    act(restoreSamples)
    render(<App />)
    visit('writing')
    type(screen.getByRole('searchbox'), 'grandmother')
    expect(screen.getByRole('status')).toHaveTextContent('1 entry')
  })
})
