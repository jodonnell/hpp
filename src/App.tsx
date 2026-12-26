import { useEffect, useRef } from 'react'
import { NotFound } from './components/ui'
import { APP_NAME } from './content/themes'
import { useRoute } from './lib/router'
import { clearSamples, hasSamples, useSnapshot } from './lib/store'
import EntryPage from './pages/EntryPage'
import { ExerciseIntro, ExerciseList } from './pages/Exercises'
import Home from './pages/Home'
import Integration from './pages/Integration'
import Journal from './pages/Journal'
import Library from './pages/Library'
import Reflections from './pages/Reflections'
import Settings from './pages/Settings'
import Write from './pages/Write'

const links = [
  { path: 'journal', label: 'Daily journal' },
  { path: 'exercises', label: 'Exercises' },
  { path: 'writing', label: 'My writing' },
  { path: 'reflections', label: 'Reflections' },
  { path: 'integration', label: 'Integration' },
]

function decode(part?: string): string | undefined {
  try {
    return part && decodeURIComponent(part)
  } catch {
    return part
  }
}

function Page({ route }: { route: string[] }) {
  const [page, arg, extra] = route
  switch (page) {
    case undefined:
      return <Home />
    case 'journal':
      return <Journal date={arg} />
    case 'exercises':
      return <ExerciseList theme={arg} />
    case 'exercise':
      return <ExerciseIntro key={arg} id={arg ?? ''} />
    case 'write':
      return <Write id={arg ?? ''} step={extra} />
    case 'entry':
      return <EntryPage key={arg} id={arg ?? ''} />
    case 'writing':
      return <Library />
    case 'reflections':
      return <Reflections thread={decode(arg)} />
    case 'integration':
      return <Integration />
    case 'settings':
      return <Settings />
    default:
      return (
        <div className="inner">
          <NotFound />
        </div>
      )
  }
}

export default function App() {
  const route = useRoute()
  const { data, saveFailed } = useSnapshot()
  const main = useRef<HTMLElement>(null)
  const writing = route[0] === 'write'
  const path = route.join('/')

  const shownPath = useRef(path)
  useEffect(() => {
    if (shownPath.current === path) return
    // Choosing a thread filters the page you're on, so keep the reader's place.
    const filtering = shownPath.current.startsWith('reflections') && path.startsWith('reflections')
    shownPath.current = path
    if (filtering) return
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [path])

  return (
    <>
      {!writing && (
        <header className="top">
          <a className="brand" href="#/">
            {APP_NAME}
          </a>
          <nav aria-label="Main">
            {links.map((l) => (
              <a
                key={l.path}
                href={`#/${l.path}`}
                aria-current={route[0] === l.path ? 'page' : undefined}
              >
                {l.label}
              </a>
            ))}
          </nav>
        </header>
      )}
      {saveFailed && (
        <p className="alert" role="alert">
          Your browser couldn’t save your latest changes. Copy your writing somewhere safe, or{' '}
          <a href="#/settings">download a backup</a>, before you close this tab.
        </p>
      )}
      <main ref={main} tabIndex={-1}>
        <Page route={route} />
      </main>
      {!writing && (
        <footer>
          {hasSamples(data) && (
            <p>
              You’re looking at sample entries from a fictional writer.{' '}
              <button className="link" onClick={clearSamples}>
                Clear them and start your own
              </button>
            </p>
          )}
          <p>
            Your writing stays on this device. Nobody monitors it.{' '}
            <a href="#/settings">Privacy and urgent support</a>
          </p>
        </footer>
      )}
    </>
  )
}
