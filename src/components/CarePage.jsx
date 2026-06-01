import { useState } from 'react'
import { REMINDER_TYPES, uid, getToday } from '../constants'
import { getCareSummary, getReminderStatus } from '../utils/reminders'
import ProgressRing from './ProgressRing'

export default function CarePage({ dog, onUpdate, setToast }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ type: 'feeding', title: '', time: '08:00' })
  const today = getToday()
  const summary = getCareSummary(dog.reminders)

  const grouped = {
    overdue: [],
    due: [],
    completed: [],
  }

  dog.reminders.forEach((r) => {
    const status = getReminderStatus(r, today)
    if (status === 'completed') grouped.completed.push(r)
    else if (status === 'overdue') grouped.overdue.push(r)
    else if (r.enabled) grouped.due.push(r)
  })

  const toggleDone = (id) => {
    onUpdate((d) => ({
      ...d,
      reminders: d.reminders.map((r) =>
        r.id === id
          ? { ...r, lastDoneDate: r.lastDoneDate === today ? '' : today }
          : r,
      ),
    }))
  }

  const removeReminder = (id) => {
    onUpdate((d) => ({
      ...d,
      reminders: d.reminders.filter((r) => r.id !== id),
    }))
    setToast('Reminder removed')
  }

  const addReminder = () => {
    if (!form.title.trim()) return
    onUpdate((d) => ({
      ...d,
      reminders: [
        {
          id: uid(),
          type: form.type,
          title: form.title.trim(),
          time: form.time,
          enabled: true,
          lastDoneDate: '',
        },
        ...d.reminders,
      ],
    }))
    setForm({ type: 'feeding', title: '', time: '08:00' })
    setShowForm(false)
    setToast('Reminder added')
  }

  const renderGroup = (title, items, tone) =>
    items.length > 0 && (
      <section className="card care-group">
        <h3 className={`care-group-title ${tone}`}>{title}</h3>
        <div className="stack">
          {items.map((r) => (
            <article className="card checklist-item reminder-row" key={r.id}>
              <label>
                <input
                  type="checkbox"
                  checked={r.lastDoneDate === today}
                  onChange={() => toggleDone(r.id)}
                />
                <span className={r.lastDoneDate === today ? 'done-text' : ''}>
                  <strong>{r.title}</strong>
                  <small>{r.time} · {r.type}</small>
                </span>
              </label>
              <button type="button" className="ghost" onClick={() => removeReminder(r.id)}>
                Delete
              </button>
            </article>
          ))}
        </div>
      </section>
    )

  return (
    <>
      <section className="card care-summary-card">
        <div className="care-summary-top">
          <div>
            <h2>{dog.name}&apos;s care</h2>
            <p className="soft-text">Due today · completed · overdue</p>
          </div>
          <ProgressRing percent={summary.progress} label={`${summary.progress}%`} />
        </div>
        <div className="care-pills">
          <span className="pill due">{summary.dueToday + summary.overdue} active</span>
          <span className="pill done">{summary.completed} done</span>
          <span className="pill late">{summary.overdue} overdue</span>
        </div>
      </section>

      <section className="card">
        <button type="button" className="primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : '+ New reminder'}
        </button>
        {showForm && (
          <div className="stack form-space">
            <div className="type-picker">
              {REMINDER_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`type-chip ${form.type === t.id ? 'active' : ''}`}
                  onClick={() => setForm((p) => ({ ...p, type: t.id }))}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
            <input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Reminder title"
            />
            <input
              type="time"
              value={form.time}
              onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
            />
            <button type="button" onClick={addReminder}>Save reminder</button>
          </div>
        )}
      </section>

      {renderGroup('Overdue', grouped.overdue, 'overdue')}
      {renderGroup('Due today', grouped.due, 'due')}
      {renderGroup('Completed today', grouped.completed, 'done')}

      {!dog.reminders.length && (
        <article className="card empty-state">
          <h3>Start a calm routine 🫧</h3>
          <p>Add feeding, medication, grooming, or training reminders.</p>
        </article>
      )}
    </>
  )
}
