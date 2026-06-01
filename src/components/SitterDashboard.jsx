import { useState } from 'react'
import { uid } from '../constants'
import { getSitterChecklistProgress } from '../utils/caregiver'
import {
  setSitterSession,
  syncSitterToOwner,
} from '../utils/sitterAccess'

const PLAN_LABELS = [
  ['feedingTimes', 'Feeding'],
  ['foodAmount', 'Food amount'],
  ['medicationSchedule', 'Medication'],
  ['walkingSchedule', 'Walks'],
  ['emergencyContact', 'Emergency'],
  ['veterinarian', 'Veterinarian'],
  ['allergies', 'Allergies'],
  ['allowedFoods', 'Allowed foods'],
  ['forbiddenFoods', 'Never feed'],
  ['favoriteToys', 'Toys'],
  ['favoriteActivities', 'Activities'],
  ['sleepingRoutine', 'Sleep'],
  ['specialNotes', 'Notes'],
]

export default function SitterDashboard({ session, onExit }) {
  const [data, setData] = useState(session)
  const [logText, setLogText] = useState('')
  const progress = getSitterChecklistProgress(data.caregiver.checklist)

  const persist = (next) => {
    setData(next)
    setSitterSession(next)
    syncSitterToOwner(next)
  }

  const toggleCheck = (taskId) => {
    persist({
      ...data,
      caregiver: {
        ...data.caregiver,
        checklist: data.caregiver.checklist.map((item) =>
          item.id === taskId ? { ...item, done: !item.done } : item,
        ),
      },
    })
  }

  const addLog = () => {
    if (!logText.trim()) return
    persist({
      ...data,
      caregiver: {
        ...data.caregiver,
        careLog: [
          {
            id: uid(),
            text: logText.trim(),
            image: '',
            timestamp: new Date().toLocaleString(),
          },
          ...data.caregiver.careLog,
        ],
      },
    })
    setLogText('')
  }

  return (
    <div className="app-shell sitter-guest-app">
      <header className="sitter-guest-header card">
        <img src={data.dogPhoto} alt="" className="switcher-thumb" />
        <div>
          <p className="eyebrow">Sitter dashboard</p>
          <h1>{data.dogName}</h1>
          <p className="soft-text">
            Access expires {data.accessExpires} · {progress.done}/{progress.total} tasks done
          </p>
        </div>
        <button type="button" className="ghost" onClick={onExit}>
          Exit
        </button>
      </header>

      <main className="page-content stack">
        <section className="card">
          <h2>Today&apos;s checklist</h2>
          {data.caregiver.checklist.map((item) => (
            <label key={item.id} className="checklist-item caregiver-check">
              <input type="checkbox" checked={item.done} onChange={() => toggleCheck(item.id)} />
              <span className={item.done ? 'done-text' : ''}>{item.text}</span>
            </label>
          ))}
        </section>

        <section className="card">
          <h2>Care guide</h2>
          <div className="care-info-read">
            {PLAN_LABELS.map(([key, label]) =>
              data.caregiver.plan[key]?.trim() ? (
                <div key={key} className="care-info-block">
                  <strong>{label}</strong>
                  <p>{data.caregiver.plan[key]}</p>
                </div>
              ) : null,
            )}
          </div>
        </section>

        <section className="card">
          <h2>Post update</h2>
          <textarea
            rows={3}
            value={logText}
            onChange={(e) => setLogText(e.target.value)}
            placeholder="Fed breakfast, went for a walk..."
          />
          <button type="button" className="primary form-space" onClick={addLog}>
            Send update to owner
          </button>
        </section>
      </main>
    </div>
  )
}
