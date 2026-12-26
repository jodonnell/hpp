import { useState } from 'react'
import { ConfirmButton, PageHead } from '../components/ui'
import { todayKey } from '../lib/dates'
import { download } from '../lib/files'
import {
  clearSamples,
  eraseEverything,
  getData,
  hasSamples,
  importBackup,
  restoreSamples,
  useData,
} from '../lib/store'

export default function Settings() {
  const data = useData()
  const [status, setStatus] = useState('')
  const open = async (file?: File) => {
    if (!file) return
    const count = importBackup(await file.text())
    setStatus(
      count === undefined
        ? 'That file isn’t a backup from this journal. Nothing was changed.'
        : `Backup restored: ${count} ${count === 1 ? 'entry' : 'entries'} read.`
    )
  }
  return (
    <div className="inner narrow">
      <PageHead title="Privacy and support" />
      <section className="care">
        <h2>If you need help now</h2>
        <p>
          Nobody reads or monitors this journal, including your therapist. If you might harm
          yourself or someone else, or you are in danger, call your local emergency number (911 in
          the US).
        </p>
        <p>
          In the US you can call or text <a href="tel:988">988</a>, the Suicide and Crisis Lifeline,
          at any hour. Elsewhere,{' '}
          <a href="https://findahelpline.com" rel="noreferrer">
            findahelpline.com
          </a>{' '}
          lists services by country.
        </p>
      </section>

      <section>
        <h2>Where your writing lives</h2>
        <p>
          Your writing is saved only in this browser on this device. There is no account, and
          nothing is sent anywhere. That also means:
        </p>
        <ul>
          <li>Anyone who can use this browser can read it. It isn’t locked or encrypted.</li>
          <li>Clearing your browser’s data erases it. Keep a backup.</li>
          <li>Other devices and browsers won’t show it, unless you restore a backup there.</li>
        </ul>
      </section>

      <section>
        <h2>Backup</h2>
        <p>The backup is a readable file. Store it somewhere private.</p>
        <div className="row">
          <button
            className="primary"
            onClick={() =>
              download(
                `journal-backup-${todayKey()}.json`,
                JSON.stringify(getData(), null, 2),
                'application/json'
              )
            }
          >
            Download backup
          </button>
          <label className="button">
            Restore from backup
            <input
              type="file"
              className="visually-hidden"
              accept="application/json,.json"
              onChange={(e) => {
                void open(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </label>
        </div>
        <p role="status">{status}</p>
      </section>

      <section>
        <h2>Sample entries</h2>
        <p>The sample journal belongs to a fictional writer, to show how the app looks in use.</p>
        <div className="row">
          {hasSamples(data) ? (
            <button onClick={clearSamples}>Clear sample entries</button>
          ) : (
            <button onClick={restoreSamples}>Bring back sample entries</button>
          )}
        </div>
      </section>

      <section>
        <h2>Erase everything</h2>
        <ConfirmButton
          label="Erase this journal"
          question="Erase all writing on this device? This can’t be undone."
          confirm="Erase everything"
          onConfirm={eraseEverything}
        />
      </section>

      <section>
        <h2>About the exercises</h2>
        <p>
          This is a demonstration. The exercise text is a draft and has not yet been clinically
          reviewed. The journal is meant to accompany psychotherapy, not replace it.
        </p>
      </section>
    </div>
  )
}
