import { clearToken, getToken } from './token'

// Base path for the API. In dev, Vite proxies `/api` → the Go server (:8080).
const BASE = import.meta.env.VITE_API_BASE ?? '/api'

/**
 * Unified API error. `message` is set to the machine `code` so existing pages
 * that read `e.message` (e.g. 'invalidCredentials') keep working; new code uses `.code`.
 */
export class ApiError extends Error {
  code: string
  status: number
  constructor(code: string, status: number) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  auth?: boolean
}

export async function apiFetch<T>(path: string, opts: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = opts

  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('network', 0)
  }

  if (res.status === 204) return undefined as T

  const text = await res.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!res.ok) {
    const code = (data as { code?: string } | null)?.code ?? 'error'
    if (res.status === 401 || code === 'unauthorized') clearToken()
    throw new ApiError(code, res.status)
  }

  return data as T
}
