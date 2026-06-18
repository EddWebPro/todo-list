/** Public user record — what the UI works with (mirrors the backend JSON). */
export interface IUser {
  id: string
  name: string
  email: string
  avatar: string | null // data URL or null
  createdAt: string // ISO date
}

export interface ICredentials {
  email: string
  password: string
}

export interface IRegisterPayload extends ICredentials {
  name: string
}
