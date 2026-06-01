import { getToday } from '../constants'
import { generateShareCode } from './caregiver'

const REGISTRY_KEY = 'pawly-sitter-registry'
const SESSION_KEY = 'pawly-sitter-session'

export const getSitterRegistry = () => {
  try {
    return JSON.parse(localStorage.getItem(REGISTRY_KEY) ?? '{}')
  } catch {
    return {}
  }
}

const saveRegistry = (registry) => {
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(registry))
}

export const getSitterSession = () => {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null')
  } catch {
    return null
  }
}

export const setSitterSession = (session) => {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export const clearSitterSession = () => {
  sessionStorage.removeItem(SESSION_KEY)
}

const encodeToken = (payload) =>
  btoa(unescape(encodeURIComponent(JSON.stringify(payload))))

const decodeToken = (token) => {
  try {
    return JSON.parse(decodeURIComponent(escape(atob(token))))
  } catch {
    return null
  }
}

export const isAccessValid = (entry) => {
  if (!entry?.shareCode || !entry.accessExpires) return false
  return entry.accessExpires >= getToday()
}

export const createSitterAccess = (dog) => {
  const shareCode = generateShareCode(dog.name)
  const expires = new Date()
  expires.setDate(expires.getDate() + 7)

  const payload = {
    shareCode,
    accessExpires: expires.toISOString().slice(0, 10),
    dogId: dog.id,
    dogName: dog.name,
    dogPhoto: dog.photo,
    caregiver: JSON.parse(JSON.stringify(dog.caregiver)),
    createdAt: Date.now(),
  }

  const registry = getSitterRegistry()
  registry[shareCode.toUpperCase()] = payload
  saveRegistry(registry)

  const base = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''
  const token = encodeToken(payload)
  const shareLink = `${base}?sitter=${encodeURIComponent(shareCode)}&token=${encodeURIComponent(token)}`

  return { shareCode, shareLink, accessExpires: payload.accessExpires, token }
}

export const resolveSitterAccess = (codeInput, tokenInput = '') => {
  const code = codeInput?.trim().toUpperCase()
  if (tokenInput) {
    const fromToken = decodeToken(tokenInput)
    if (fromToken && isAccessValid(fromToken)) {
      if (code && fromToken.shareCode.toUpperCase() !== code) return null
      return fromToken
    }
  }

  if (!code) return null
  const entry = getSitterRegistry()[code]
  if (!entry || !isAccessValid(entry)) return null
  return entry
}

export const syncSitterToOwner = (session) => {
  if (!session?.dogId) return
  try {
    const raw = localStorage.getItem('pawly-data-v2')
    if (!raw) return
    const data = JSON.parse(raw)
    const idx = data.dogs?.findIndex((d) => d.id === session.dogId)
    if (idx < 0) return
    data.dogs[idx].caregiver = session.caregiver
    localStorage.setItem('pawly-data-v2', JSON.stringify(data))

    const registry = getSitterRegistry()
    if (registry[session.shareCode.toUpperCase()]) {
      registry[session.shareCode.toUpperCase()].caregiver = session.caregiver
      saveRegistry(registry)
    }
  } catch {
    /* ignore */
  }
}

export const parseSitterFromUrl = () => {
  const params = new URLSearchParams(window.location.search)
  const sitter = params.get('sitter')
  const token = params.get('token')
  if (!sitter && !token) return null
  return resolveSitterAccess(sitter ?? '', token ?? '')
}
