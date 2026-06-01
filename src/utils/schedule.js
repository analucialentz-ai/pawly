import { getToday } from '../constants'
import { getReminderStatus } from './reminders'
import { getWalkStats } from './walks'

export const buildTodaySchedule = (dog) => {
  const today = getToday()
  const items = []

  dog.reminders
    .filter((r) => r.enabled)
    .forEach((r) => {
      const status = getReminderStatus(r, today)
      items.push({
        id: r.id,
        kind: 'reminder',
        type: r.type,
        time: r.time || '23:59',
        title: r.title,
        status,
        icon:
          r.type === 'feeding' ? '🍽️' : r.type === 'medication' ? '💊' : r.type === 'grooming' ? '✂️' : r.type === 'training' ? '🎾' : '✨',
      })
    })

  const walkStats = getWalkStats(dog.walk)
  items.push({
    id: 'walk-today',
    kind: 'walk',
    type: 'walk',
    time: '18:00',
    title: walkStats.walkedToday ? "Today's walk — done" : "Today's walk",
    status: walkStats.walkedToday ? 'completed' : 'due',
    icon: '🐾',
  })

  const order = { overdue: 0, due: 1, completed: 2, disabled: 3 }
  return items.sort((a, b) => {
    const diff = (order[a.status] ?? 9) - (order[b.status] ?? 9)
    if (diff !== 0) return diff
    return a.time.localeCompare(b.time)
  })
}

export const getNextFeeding = (dog) => {
  const today = getToday()
  return dog.reminders
    .filter((r) => r.enabled && r.type === 'feeding' && r.lastDoneDate !== today)
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''))[0]
}

export const getNextWalk = (dog) => {
  const walkStats = getWalkStats(dog.walk)
  if (walkStats.walkedToday) return null
  const walkReminder = dog.reminders.find((r) => r.enabled && /walk/i.test(r.title))
  return {
    time: walkReminder?.time || 'Anytime today',
    title: walkReminder?.title || "Today's walk",
  }
}

export const getMedicationReminders = (dog) => {
  const today = getToday()
  return dog.reminders.filter(
    (r) => r.enabled && r.type === 'medication' && r.lastDoneDate !== today,
  )
}
