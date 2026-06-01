import { getToday } from '../constants'

export const getWalkStats = (walk = {}) => {
  const history = walk.history ?? []
  const totalWalks = walk.totalWalks ?? history.length
  const longestStreak = walk.longestStreak ?? walk.currentStreak ?? 0
  const currentStreak = walk.currentStreak ?? 0

  const today = getToday()
  const monthPrefix = today.slice(0, 7)
  const monthDays = history.filter((d) => d.startsWith(monthPrefix))
  const monthlyStreak = computeMonthStreak(monthDays)

  const last7 = [...Array(7)].map((_, idx) => {
    const day = new Date()
    day.setDate(day.getDate() - idx)
    return day.toISOString().slice(0, 10)
  })
  const weeklyCount = last7.filter((d) => history.includes(d)).length

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    monthlyStreak,
    totalWalks,
    weeklyCount,
    walkedToday: walk.lastWalkDate === today,
  }
}

const computeMonthStreak = (days) => {
  if (!days.length) return 0
  const sorted = [...new Set(days)].sort()
  let best = 1
  let current = 1
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = new Date(sorted[i - 1])
    prev.setDate(prev.getDate() + 1)
    if (prev.toISOString().slice(0, 10) === sorted[i]) {
      current += 1
      best = Math.max(best, current)
    } else {
      current = 1
    }
  }
  return best
}

export const completeWalkForDog = (dog) => {
  const today = getToday()
  if (dog.walk.lastWalkDate === today) return dog

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const expectedPrevious = yesterday.toISOString().slice(0, 10)
  const streak =
    dog.walk.lastWalkDate === expectedPrevious ? dog.walk.currentStreak + 1 : 1
  const history = [...new Set([today, ...(dog.walk.history ?? [])])].slice(0, 365)
  const totalWalks = (dog.walk.totalWalks ?? dog.walk.history?.length ?? 0) + 1
  const longestStreak = Math.max(dog.walk.longestStreak ?? 0, streak)

  return {
    ...dog,
    walk: {
      ...dog.walk,
      currentStreak: streak,
      longestStreak,
      totalWalks,
      lastWalkDate: today,
      history,
    },
  }
}
