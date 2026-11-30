import { getAuthToken } from './authApi'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function request(path, options = {}) {
  const token = getAuthToken()
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    const rawMessage = data?.message
    const errorMessage = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage || `Request failed (${res.status})`
    const err = new Error(errorMessage)
    err.status = res.status
    throw err
  }

  return data
}

export function fetchMessages(state) {
  const query = state ? `?state=${encodeURIComponent(state)}` : ''
  return request(`/messages${query}`)
}

export function fetchStats() {
  return request('/stats')
}

export function createMessage(payload) {
  return request('/messages', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateMessage(id, payload) {
  return request(`/messages/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteMessage(id) {
  return request(`/messages/${id}`, {
    method: 'DELETE',
  })
}
