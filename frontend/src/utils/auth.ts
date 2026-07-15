export function getUserType(): 'student' | 'company' | null {
  const userType = localStorage.getItem('user_type')
  return userType === 'student' || userType === 'company'
    ? userType
    : null
}

export function getUserId(): string | null {
  return localStorage.getItem('user_id')
}

export function getToken(): string | null {
  return localStorage.getItem('token')
}

export function isAuthenticated(): boolean {
  return Boolean(getUserType() && getUserId() && getToken())
}

export function setSession(
  userType: 'student' | 'company',
  userId: string,
  token: string
): void {
  localStorage.setItem('user_type', userType)
  localStorage.setItem('user_id', userId)
  localStorage.setItem('token', token)
}

export function clearSession(): void {
  localStorage.removeItem('user_type')
  localStorage.removeItem('user_id')
  localStorage.removeItem('token')
}