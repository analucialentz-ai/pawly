export const emptyHealth = () => ({
  weightHistory: [],
  vaccinations: [],
  vetVisits: [],
  medications: [],
  allergies: '',
  medicalNotes: '',
})

export const migrateHealth = (dog) => {
  const base = dog.health ?? emptyHealth()
  const weightHistory = base.weightHistory?.length
    ? base.weightHistory
    : dog.weight
      ? [{ id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10), value: dog.weight }]
      : []

  return {
    ...emptyHealth(),
    ...base,
    weightHistory,
    allergies: base.allergies || dog.caregiver?.plan?.allergies || '',
  }
}

export const parseWeightNumber = (value) => {
  const match = String(value).match(/[\d.]+/)
  return match ? parseFloat(match[0]) : null
}

export const getWeightChartPoints = (weightHistory) => {
  const sorted = [...(weightHistory ?? [])]
    .filter((e) => parseWeightNumber(e.value) != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-8)

  if (!sorted.length) return { points: [], min: 0, max: 10 }

  const values = sorted.map((e) => parseWeightNumber(e.value))
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const points = sorted.map((entry, i) => ({
    x: sorted.length === 1 ? 50 : (i / (sorted.length - 1)) * 100,
    y: 100 - ((parseWeightNumber(entry.value) - min) / range) * 80 - 10,
    label: entry.date.slice(5),
    value: entry.value,
  }))

  return { points, min, max }
}
