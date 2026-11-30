const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const TOKEN_KEY = 'the_shore_token'

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function authRequest(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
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

export function registerUser(payload) {
  return authRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function loginUser(payload) {
  return authRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function fetchCurrentUser() {
  const token = getAuthToken()
  return authRequest('/auth/me', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
}
