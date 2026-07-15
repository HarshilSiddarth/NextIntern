import { getUserId, getUserType, clearSession } from './auth'

export async function apiFetch(path: string, opts: RequestInit = {}) {
  const userType = getUserType()
  const userId = getUserId()
  const headers = opts.headers ? new Headers(opts.headers) : new Headers()
  headers.set('Content-Type', 'application/json')

  if (userType === 'student' && userId) {
    headers.set('X-Student-Id', userId)
  } else if (userType === 'company' && userId) {
    headers.set('X-Company-Id', userId)
  }

  const res = await fetch(path, { ...opts, headers })
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      clearSession()
    }
    const text = await res.text()
    throw new Error(text || res.statusText)
  }

  const contentType = res.headers.get('content-type')
  if (contentType && contentType.includes('application/json')) {
    return await res.json()
  }

  return null
}
