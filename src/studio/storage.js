const AUTH_KEY = 'orian_studio_auth'

export function signIn() {
  const user = { name: 'Demo User', email: 'demo@orian.studio', plan: 'pro', created: Date.now() }
  localStorage.setItem(AUTH_KEY, JSON.stringify(user))
  return user
}

export function signOut() {
  localStorage.removeItem(AUTH_KEY)
}

export function getUser() {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}
