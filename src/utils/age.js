export const calculateAge = (birthday) => {
  if (!birthday) return ''
  const birth = new Date(birthday)
  if (Number.isNaN(birth.getTime())) return ''
  const now = new Date()
  let years = now.getFullYear() - birth.getFullYear()
  let months = now.getMonth() - birth.getMonth()
  if (months < 0 || (months === 0 && now.getDate() < birth.getDate())) {
    years -= 1
    months += 12
  }
  if (now.getDate() < birth.getDate()) months -= 1
  if (months < 0) months += 12
  if (years < 1) return months <= 1 ? `${months || 1} mo` : `${months} mos`
  if (months === 0) return `${years} yr${years > 1 ? 's' : ''}`
  return `${years} yr${years > 1 ? 's' : ''}, ${months} mo`
}

export const formatAgeDisplay = (dog) => {
  if (dog.birthday) return calculateAge(dog.birthday)
  if (dog.age) return `${dog.age} yr${dog.age === '1' ? '' : 's'}`
  return ''
}
