import { formatAgeDisplay } from '../utils/age'
import { getCarePlanStatus } from '../utils/caregiver'
import { getCareSummary } from '../utils/reminders'
import {
  buildTodaySchedule,
  getMedicationReminders,
  getNextFeeding,
  getNextWalk,
} from '../utils/schedule'
import { getWalkStats } from '../utils/walks'
import { getSitterChecklistProgress } from '../utils/caregiver'
export default function HomePage({ dog, onNavigate, onCompleteWalk }) {
  const age = formatAgeDisplay(dog)
  const schedule = buildTodaySchedule(dog)
  const care = getCareSummary(dog.reminders)
  const walkStats = getWalkStats(dog.walk)
  const nextFeeding = getNextFeeding(dog)
  const nextWalk = getNextWalk(dog)
  const meds = getMedicationReminders(dog)
  const sitterStatus = getCarePlanStatus(dog.caregiver)
  const sitterProgress = getSitterChecklistProgress(dog.caregiver.checklist)
  const dayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  return (
    <>
      <section className="card daily-overview animate-in">
        <p className="eyebrow">{dayLabel}</p>
        <h2>Good day with {dog.name} 👋</h2>
        <div className="overview-bar">
          <div className="overview-fill" style={{ width: `${care.progress}%` }} />
        </div>
        <p className="soft-text">
          {care.completed} of {care.total} care tasks done
          {care.overdue > 0 && <span className="overdue-inline"> · {care.overdue} overdue</span>}
        </p>
      </section>

      <section className="card dashboard-hero">
        <img src={dog.photo} alt={dog.name} className="dashboard-hero-photo" />
        <div className="dashboard-hero-info">
          <h2>{dog.name}</h2>
          <p className="hero-meta">{[age, dog.breed].filter(Boolean).join(' · ')}</p>
          <span
            className={`care-badge ${sitterStatus.complete ? 'complete' : sitterStatus.ready ? 'ready' : ''}`}
          >
            {sitterStatus.complete ? '✅' : sitterStatus.ready ? '🏡' : '💭'} {sitterStatus.label}
          </span>
        </div>
      </section>

      <section className="highlights-row">
        <article className="card highlight-card">
          <span className="highlight-icon">🍽️</span>
          <h3>Next feeding</h3>
          <p className="highlight-value">{nextFeeding?.time ?? '—'}</p>
          <p className="soft-text">{nextFeeding?.title ?? 'Add on Care'}</p>
        </article>
        <article className="card highlight-card">
          <span className="highlight-icon">🐾</span>
          <h3>Next walk</h3>
          <p className="highlight-value">{nextWalk?.time ?? 'Done ✓'}</p>
          <p className="soft-text">
            {walkStats.walkedToday ? `${walkStats.currentStreak} day streak` : nextWalk?.title ?? 'Log walk'}
          </p>
          {!walkStats.walkedToday && onCompleteWalk && (
            <button type="button" className="ghost small-btn" onClick={onCompleteWalk}>
              Log walk
            </button>
          )}
        </article>
      </section>

      {meds.length > 0 && (
        <section className="card med-alert-card">
          <h3>💊 Medication reminders</h3>
          <ul className="reminder-list compact">
            {meds.map((m) => (
              <li key={m.id}>
                <span>{m.time}</span>
                <strong>{m.title}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <div className="section-header">
          <h2>Today&apos;s schedule</h2>
          <button type="button" className="text-link" onClick={() => onNavigate('care')}>
            Manage
          </button>
        </div>
        {schedule.length ? (
          <ul className="schedule-timeline">
            {schedule.map((item) => (
              <li key={item.id} className={`schedule-item status-${item.status}`}>
                <span className="schedule-time">{item.time}</span>
                <span className="schedule-icon">{item.icon}</span>
                <div className="schedule-body">
                  <strong>{item.title}</strong>
                  <small>{item.status === 'completed' ? 'Done' : item.status === 'overdue' ? 'Overdue' : 'Upcoming'}</small>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="soft-text">Add reminders on Care to build your day.</p>
        )}
      </section>

      {dog.caregiver.shareCode && (
        <section className="card sitter-pulse-card">
          <h3>🏡 Sitter access active</h3>
          <p className="soft-text">
            Code {dog.caregiver.shareCode} · expires {dog.caregiver.accessExpires}
          </p>
          <p>
            Checklist {sitterProgress.done}/{sitterProgress.total} completed today
          </p>
          <button type="button" className="text-link" onClick={() => onNavigate('sitter')}>
            Manage sitter guide
          </button>
        </section>
      )}

      {dog.memories.length > 0 && (
        <section className="card">
          <div className="section-header">
            <h2>Recent memories</h2>
            <button type="button" className="text-link" onClick={() => onNavigate('memories')}>
              Journal
            </button>
          </div>
          <div className="memory-scroll">
            {dog.memories.slice(0, 8).map((memory) => {
              const thumb = memory.images?.[0]
              return (
                <figure key={memory.id} className="memory-scroll-item">
                  {thumb ? (
                    <img src={thumb} alt={memory.title} />
                  ) : (
                    <div className="memory-placeholder">💕</div>
                  )}
                  {memory.favorite && <span className="fav-badge">♥</span>}
                  <figcaption>{memory.title}</figcaption>
                </figure>
              )
            })}
          </div>
        </section>
      )}
    </>
  )
}
