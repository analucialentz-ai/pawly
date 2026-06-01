import { getToday, uid, SITTER_CHECKLIST_ITEMS } from '../constants'

export const emptyCaregiverPlan = () => ({
  feedingTimes: '',
  foodAmount: '',
  medicationSchedule: '',
  walkingSchedule: '',
  emergencyContact: '',
  veterinarian: '',
  allergies: '',
  allowedFoods: '',
  forbiddenFoods: '',
  favoriteToys: '',
  favoriteActivities: '',
  sleepingRoutine: '',
  groomingInstructions: '',
  specialNotes: '',
})

export const emptySitter = () => ({
  shareCode: '',
  shareLink: '',
  accessExpires: '',
  plan: emptyCaregiverPlan(),
  checklist: SITTER_CHECKLIST_ITEMS.map((text) => ({ id: uid(), text, done: false })),
  checklistDate: getToday(),
  careLog: [],
})

export const generateShareCode = (dogName) => {
  const slug = dogName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8) || 'PUP'
  const num = Math.floor(1000 + Math.random() * 9000)
  return `PAWLY-${slug}-${num}`
}

export const buildShareLink = (shareCode) => {
  const base = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''
  return `${base}?sitter=${encodeURIComponent(shareCode)}`
}

export const migrateCaregiver = (dog) => {
  const base = dog.caregiver ?? dog.sitter ?? emptySitter()
  const today = getToday()
  let checklist = base.checklist?.length
    ? base.checklist
    : SITTER_CHECKLIST_ITEMS.map((text) => ({ id: uid(), text, done: false }))

  if (base.checklistDate !== today) {
    checklist = checklist.map((item) => ({ ...item, done: false }))
  }

  const shareCode = base.shareCode ?? ''
  return {
    shareCode,
    shareLink: base.shareLink || (shareCode ? buildShareLink(shareCode) : ''),
    accessExpires: base.accessExpires ?? '',
    plan: { ...emptyCaregiverPlan(), ...base.plan },
    checklist,
    checklistDate: today,
    careLog: base.careLog ?? [],
  }
}

const PLAN_FIELDS = [
  'feedingTimes',
  'foodAmount',
  'medicationSchedule',
  'walkingSchedule',
  'emergencyContact',
  'veterinarian',
  'allergies',
  'allowedFoods',
  'forbiddenFoods',
  'favoriteToys',
  'favoriteActivities',
  'sleepingRoutine',
  'groomingInstructions',
  'specialNotes',
]

export const getCarePlanStatus = (caregiver) => {
  const plan = caregiver?.plan ?? {}
  const filled = PLAN_FIELDS.filter((key) => plan[key]?.trim()).length
  if (filled >= 5 && (plan.emergencyContact?.trim() || plan.veterinarian?.trim())) {
    return { label: 'Sitter guide complete', ready: true, complete: true }
  }
  if (filled >= 2 || caregiver?.shareCode) {
    return { label: 'Sitter guide ready', ready: true, complete: false }
  }
  return { label: 'Set up sitter guide', ready: false, complete: false }
}

export const getSitterChecklistProgress = (checklist) => {
  const total = checklist.length
  const done = checklist.filter((i) => i.done).length
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 }
}
