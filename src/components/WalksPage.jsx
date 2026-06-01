import { WALK_BADGES } from '../constants'
import { getWalkStats } from '../utils/walks'

export default function WalksPage({ dog, onCompleteWalk }) {
  const stats = getWalkStats(dog.walk)
  const earned = WALK_BADGES.filter((b) => b.test(stats))

  return (
    <>
      <section className="card walks-hero">
        <h2>{dog.name}&apos;s walks</h2>
        <p className="big streak-display">{stats.currentStreak} day streak 🔥</p>
        <button
          type="button"
          className="primary"
          onClick={onCompleteWalk}
          disabled={stats.walkedToday}
        >
          {stats.walkedToday ? 'Walk logged today ✨' : 'Log today\'s walk'}
        </button>
      </section>

      <section className="stat-grid walks-stats">
        <article className="card mini-stat">
          <h3>Weekly</h3>
          <p className="stat-value">{stats.weeklyCount}/7</p>
        </article>
        <article className="card mini-stat">
          <h3>Monthly best</h3>
          <p className="stat-value">{stats.monthlyStreak} days</p>
        </article>
        <article className="card mini-stat">
          <h3>Longest</h3>
          <p className="stat-value">{stats.longestStreak} days</p>
        </article>
        <article className="card mini-stat">
          <h3>Total walks</h3>
          <p className="stat-value">{stats.totalWalks}</p>
        </article>
      </section>

      <section className="card">
        <h3>This week</h3>
        <div className="week-row">
          {[...Array(7)].map((_, idx) => {
            const day = new Date()
            day.setDate(day.getDate() - (6 - idx))
            const key = day.toISOString().slice(0, 10)
            const label = day.toLocaleDateString(undefined, { weekday: 'narrow' })
            return (
              <div key={key} className="week-cell">
                <div className={`paw-dot ${dog.walk.history.includes(key) ? 'done' : ''}`}>🐾</div>
                <small>{label}</small>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card">
        <h3>Achievements</h3>
        <div className="badge-grid">
          {WALK_BADGES.map((badge) => {
            const unlocked = badge.test(stats)
            return (
              <div key={badge.id} className={`badge-card ${unlocked ? 'unlocked' : ''}`}>
                <span className="badge-emoji">{badge.emoji}</span>
                <span>{badge.label}</span>
                {unlocked && <span className="badge-check">✓</span>}
              </div>
            )
          })}
        </div>
        {earned.length > 0 && (
          <p className="soft-text celebrate">You&apos;ve unlocked {earned.length} badge{earned.length > 1 ? 's' : ''}!</p>
        )}
      </section>
    </>
  )
}
