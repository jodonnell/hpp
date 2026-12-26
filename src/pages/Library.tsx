import { useState } from 'react'
import { EntryCard, PageHead } from '../components/ui'
import { themes } from '../content/themes'
import { hasWriting, matches, newestFirst, themeOf } from '../lib/entries'
import { useData } from '../lib/store'

export default function Library() {
  const { entries } = useData()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('all')
  const [marked, setMarked] = useState(false)

  const all = entries.filter(hasWriting)
  const shown = all
    .filter((e) => kind === 'all' || (themeOf(e) ?? 'daily') === kind)
    .filter((e) => !marked || e.bookmarked)
    .filter((e) => !query.trim() || matches(e, query.trim()))
    .sort(newestFirst)

  return (
    <div className="inner">
      <PageHead title="My writing">
        <div className="row filters">
          <label>
            Search
            <input
              type="search"
              placeholder="A word, a person, a feeling"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label>
            Show
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="all">Everything</option>
              <option value="daily">Daily journal</option>
              {themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={marked} onChange={(e) => setMarked(e.target.checked)} />
            Bookmarked only
          </label>
        </div>
      </PageHead>
      <p className="note" role="status">
        {shown.length} {shown.length === 1 ? 'entry' : 'entries'}
      </p>
      <div className="cards">
        {shown.map((e) => (
          <EntryCard key={e.id} entry={e} />
        ))}
      </div>
      {shown.length === 0 && (
        <p>
          {all.length ? (
            'Nothing matches. Try fewer words or a different filter.'
          ) : (
            <>
              Nothing here yet. <a href="#/journal">Write today’s page</a> or{' '}
              <a href="#/exercises">choose an exercise</a>.
            </>
          )}
        </p>
      )}
    </div>
  )
}
