export const ADMIN_TOKEN_KEY = 'yiwei_admin_token'

export function getStoredToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY)
}

export function setStoredToken(token: string) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token)
}

export function clearStoredAuth() {
  localStorage.removeItem(ADMIN_TOKEN_KEY)
}
