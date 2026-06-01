export const NAV_PAGES = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'care', label: 'Care', icon: '💗' },
  { id: 'walks', label: 'Walks', icon: '🐾' },
  { id: 'memories', label: 'Journal', icon: '📔' },
  { id: 'health', label: 'Health', icon: '🩺' },
  { id: 'sitter', label: 'Sitter', icon: '🏡' },
  { id: 'ai', label: 'Pawly AI', icon: '✨' },
  { id: 'profile', label: 'Profile', icon: '👤' },
]

export const MEMORY_TAGS = [
  'Funny',
  'Cute',
  'Training',
  'Travel',
  'Vet',
  'Health',
  'Adventure',
  'Walk',
  'Other',
]

export const REMINDER_TYPES = [
  { id: 'feeding', label: 'Feeding', icon: '🍽️' },
  { id: 'medication', label: 'Medication', icon: '💊' },
  { id: 'grooming', label: 'Grooming', icon: '✂️' },
  { id: 'training', label: 'Training', icon: '🎾' },
  { id: 'custom', label: 'Custom', icon: '✨' },
]

export const SITTER_CHECKLIST_ITEMS = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Water',
  'Medication',
  'Walks',
]

export const WALK_BADGES = [
  { id: 'first-walk', label: 'First Walk', emoji: '🐾', test: (s) => s.totalWalks >= 1 },
  { id: 'streak-7', label: '7 Day Streak', emoji: '🔥', test: (s) => s.longestStreak >= 7 },
  { id: 'streak-30', label: '30 Day Streak', emoji: '⭐', test: (s) => s.longestStreak >= 30 },
  { id: 'walks-100', label: '100 Walks', emoji: '🏆', test: (s) => s.totalWalks >= 100 },
]

export const VET_DISCLAIMER =
  'This does not replace professional veterinary advice. Contact your vet for medical concerns.'

export const getToday = () => new Date().toISOString().slice(0, 10)
export const uid = () => crypto.randomUUID()
