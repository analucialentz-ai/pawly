import { getToday } from '../constants'

export const migrateReminders = (dog) => {
  if (dog.reminders?.length) return dog.reminders

  return (dog.tasks ?? []).map((task) => ({
    id: task.id,
    type: 'custom',
    title: task.text,
    time: '09:00',
    enabled: true,
    lastDoneDate: task.done ? getToday() : '',
  }))
}

export const getReminderStatus = (reminder, today = getToday()) => {
  if (!reminder.enabled) return 'disabled'
  if (reminder.lastDoneDate === today) return 'completed'
  const now = new Date()
  const [h, m] = (reminder.time || '23:59').split(':').map(Number)
  const due = new Date()
  due.setHours(h, m, 0, 0)
  if (now > due) return 'overdue'
  return 'due'
}

export const getCareSummary = (reminders, today = getToday()) => {
  const active = reminders.filter((r) => r.enabled)
  const completed = active.filter((r) => r.lastDoneDate === today).length
  const overdue = active.filter((r) => getReminderStatus(r, today) === 'overdue').length
  const dueToday = active.filter(
    (r) => r.lastDoneDate !== today && getReminderStatus(r, today) !== 'disabled',
  ).length
  const total = active.length
  const progress = total ? Math.round((completed / total) * 100) : 0
  return { completed, overdue, dueToday, total, progress }
}

export const getNextFeeding = (reminders) => {
  const today = getToday()
  const feeding = reminders
    .filter((r) => r.enabled && r.type === 'feeding' && r.lastDoneDate !== today)
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''))
  return feeding[0] ?? null
}
