import { VET_DISCLAIMER } from '../constants'

const isUrgentMedicalQuestion = (question) =>
  /not breathing|seizure|collapse|collapsed|poison|toxic|blood|can.?t stand|choking|vomit blood|bloody diarrhea|hit by car|burn/i.test(
    question,
  )

const withDisclaimer = (answer) => `${answer}\n\n—\n${VET_DISCLAIMER}`

const buildPrefix = (context) => {
  const parts = []
  if (context.name) parts.push(context.name)
  if (context.breed) parts.push(`a ${context.breed}`)
  if (context.weight) parts.push(`(${context.weight})`)
  if (!parts.length) return ''
  let line = `For ${parts.join(', ')}, `
  if (context.allergies?.trim()) line += `note allergies: ${context.allergies.trim()}. `
  if (context.medicalNotes?.trim()) line += `Health notes: ${context.medicalNotes.trim().slice(0, 120)}. `
  return line
}

export const askPawlyAI = async (question, context = {}) => {
  const text = question.toLowerCase()
  const prefix = buildPrefix(context)
  const breed = context.breed ? ` As a ${context.breed},` : ''

  if (isUrgentMedicalQuestion(text)) {
    return withDisclaimer(
      `${prefix}this sounds potentially urgent. Please contact a veterinarian or emergency clinic immediately. Keep your dog warm and calm, and avoid giving medication unless a vet instructs you.`,
    )
  }

  if (/(scratch|itch|skin|rash|licking paws)/i.test(text)) {
    return withDisclaimer(
      `${prefix}persistent scratching can come from allergies, fleas, dry skin, or irritation.${breed} Note what changed recently (food, shampoo, season). Gently check skin for redness or parasites. If scratching is intense, causes wounds, or lasts more than a few days, book a vet visit.`,
    )
  }

  if (/(food|eat|diet|treat|kibble|nutrition)/i.test(text)) {
    return withDisclaimer(
      `${prefix}use measured portions and a complete balanced diet.${breed} Safe treats are usually small pieces of plain cooked chicken, carrots, or dog-safe fruits — avoid grapes, chocolate, onions, and xylitol. Transition new foods over 7–10 days. Sudden appetite loss or repeated vomiting needs a vet.`,
    )
  }

  if (/(brush|brushing|groom|coat|fur|shedding|bath)/i.test(text)) {
    return withDisclaimer(
      `${prefix}groom 2–4× weekly with a gentle brush, reward calm behavior, and stop if skin looks irritated.${breed} Wire or double coats often benefit from line brushing rather than only surface strokes.`,
    )
  }

  if (/(walk|exercise|activity|streak|play|5.year|5 year|old dog)/i.test(text)) {
    return withDisclaimer(
      `${prefix}most adult dogs thrive on 30–90 minutes of daily activity split into walks and play.${breed} Moderate walks plus sniffing and mental games (puzzle feeders, short training) work well. Adjust for heat, health, and energy.`,
    )
  }

  if (/(train|sit|stay|command|bark|obedience|puppy|teach)/i.test(text)) {
    return withDisclaimer(
      `${prefix}to teach "sit": hold a treat at the nose, slowly lift it over the head until the bottom touches the floor, say "sit," then reward within 1 second. Practice 5-minute sessions, 3–5 times daily, in a quiet room before adding distractions.`,
    )
  }

  if (/(safe|danger|toxic|chocolate|grape|xylitol|medicine)/i.test(text)) {
    return withDisclaimer(
      `${prefix}store toxic foods and medications securely, supervise new toys, and inspect paws after walks. If ingestion is suspected, call your vet or poison helpline immediately.`,
    )
  }

  if (/(vet|vaccin|worm|flea|tick|health check)/i.test(text)) {
    return withDisclaimer(
      `${prefix}keep vaccinations and parasite prevention on schedule your vet recommends. Track weight, appetite, and energy at home — changes lasting more than 48 hours are worth a call.`,
    )
  }

  return withDisclaimer(
    `${prefix}strong daily foundations: fresh water, consistent meals, movement, gentle training, coat care, and noting behavior changes.`,
  )
}
