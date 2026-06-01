import { migrateCaregiver } from './caregiver'
import { migrateHealth } from './health'
import { migrateReminders } from './reminders'
import { avatar } from './images'

export const emptyDogProfile = () => ({
  age: '',
  birthday: '',
  breed: '',
  gender: '',
  weight: '',
  favoriteSnack: '',
  personality: '',
  funFact: '',
})

export const migrateMemory = (memory) => {
  const images = memory.images?.length
    ? memory.images
    : memory.image
      ? [memory.image]
      : []
  return {
    id: memory.id,
    title: memory.title ?? '',
    text: memory.text ?? '',
    date: memory.date ?? new Date().toISOString().slice(0, 10),
    images,
    video: memory.video ?? '',
    tag: memory.tag ?? 'Cute',
    mood: memory.mood ?? memory.tag ?? '',
    favorite: !!memory.favorite,
  }
}

export const migrateDog = (dog) => {
  const profile = {
    age: dog.age ?? '',
    birthday: dog.birthday ?? '',
    breed: dog.breed ?? '',
    gender: dog.gender ?? '',
    weight: dog.weight ?? '',
    favoriteSnack: dog.favoriteSnack ?? dog.about?.favorites ?? '',
    personality: dog.personality ?? dog.about?.personality ?? '',
    funFact: dog.funFact ?? dog.about?.fact ?? '',
  }

  let memories = (dog.memories ?? []).map(migrateMemory)
  if (!memories.length && (dog.diary?.length || dog.photos?.length)) {
    const fromDiary = (dog.diary ?? []).map((entry) =>
      migrateMemory({
        id: entry.id,
        title: entry.title,
        text: entry.text,
        date: entry.date,
        image: entry.image ?? '',
        tag: entry.tag ?? 'Cute',
      }),
    )
    const fromPhotos = (dog.photos ?? []).map((photo) =>
      migrateMemory({
        id: photo.id,
        title: photo.caption || 'Photo moment',
        text: '',
        date: photo.date,
        image: photo.src,
        tag: 'Cute',
      }),
    )
    memories = [...fromDiary, ...fromPhotos]
  }

  const walk = {
    currentStreak: 0,
    longestStreak: 0,
    totalWalks: 0,
    lastWalkDate: '',
    history: [],
    ...dog.walk,
  }
  walk.longestStreak = Math.max(walk.longestStreak, walk.currentStreak)
  walk.totalWalks = walk.totalWalks || walk.history?.length || 0

  const reminders = migrateReminders({ ...dog, memories })
  const health = migrateHealth({ ...dog, ...profile })

  return {
    ...dog,
    ...profile,
    memories,
    walk,
    reminders,
    health,
    caregiver: migrateCaregiver(dog),
  }
}

export const createDog = (fields = {}) => {
  const name = fields.name?.trim() || 'New pup'
  return migrateDog({
    id: `dog-${crypto.randomUUID()}`,
    name,
    photo: fields.photo || avatar('🐶', '#ffd8e8', '#ffdca8'),
    ...emptyDogProfile(),
    ...fields,
    walk: { currentStreak: 0, longestStreak: 0, totalWalks: 0, lastWalkDate: '', history: [] },
    reminders: [],
    memories: [],
    health: fields.weight
      ? { weightHistory: [{ id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10), value: fields.weight }] }
      : undefined,
  })
}
