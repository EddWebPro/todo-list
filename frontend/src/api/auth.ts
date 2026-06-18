import { apiFetch } from './client'
import type { ICredentials, IRegisterPayload, IUser } from '@/shared/types/user'

export const register = (payload: IRegisterPayload) =>
  apiFetch<{ user: IUser; token: string }>('/auth/register', {
    method: 'POST',
    body: payload,
    auth: false,
  })

export const login = (credentials: ICredentials) =>
  apiFetch<{ user: IUser; token: string }>('/auth/login', {
    method: 'POST',
    body: credentials,
    auth: false,
  })

export const me = () => apiFetch<{ user: IUser }>('/auth/me').then((r) => r.user)

export const updateProfile = (patch: Partial<Pick<IUser, 'name' | 'email' | 'avatar'>>) =>
  apiFetch<{ user: IUser }>('/users/me', { method: 'PATCH', body: patch }).then((r) => r.user)

export const changePassword = (oldPassword: string, newPassword: string) =>
  apiFetch<void>('/users/me/password', { method: 'PUT', body: { oldPassword, newPassword } })

export const deleteAccount = () => apiFetch<void>('/users/me', { method: 'DELETE' })
