import { getAuthToken } from './authApi'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export async function suggestModeration(message) {
  const token = getAuthToken()
  const res = await fetch(`${API_BASE_URL}/ai/suggest-moderation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ message }),
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    const rawMessage = data?.message
    const errorMessage = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage || `Request AI gagal (${res.status})`
    const err = new Error(errorMessage)
    err.status = res.status
    throw err
  }

  return data
}
