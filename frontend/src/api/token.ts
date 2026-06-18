// The JWT issued by the backend, kept in localStorage and sent as a Bearer token.
const KEY = 'auth:token'

export const getToken = (): string | null => localStorage.getItem(KEY)
export const setToken = (token: string): void => localStorage.setItem(KEY, token)
export const clearToken = (): void => localStorage.removeItem(KEY)
