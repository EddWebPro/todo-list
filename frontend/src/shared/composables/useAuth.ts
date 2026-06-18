import { computed, ref } from 'vue'
import { router } from '@/router'
import * as api from '@/api/auth'
import { ApiError } from '@/api/client'
import { clearToken, getToken, setToken } from '@/api/token'
import type { ICredentials, IRegisterPayload, IUser } from '@/shared/types/user'

// Module-level singleton state. currentUser starts null and is filled by
// initAuth() (awaited in main.ts before mount), so the router guard reads the
// correct value on the first navigation.
const currentUser = ref<IUser | null>(null)
const loading = ref(false)

/** Validate an existing token before the app mounts. */
export async function initAuth(): Promise<void> {
  if (!getToken()) return
  try {
    currentUser.value = await api.me()
  } catch (e) {
    // Drop the token only on an explicit auth failure, not a transient outage.
    if (e instanceof ApiError && (e.status === 401 || e.code === 'unauthorized')) {
      clearToken()
      currentUser.value = null
    }
  }
}

export const useAuth = () => {
  const isAuthenticated = computed(() => currentUser.value !== null)

  async function login(credentials: ICredentials): Promise<IUser> {
    loading.value = true
    try {
      const { user, token } = await api.login(credentials)
      setToken(token)
      currentUser.value = user
      return user
    } finally {
      loading.value = false
    }
  }

  async function register(payload: IRegisterPayload): Promise<IUser> {
    loading.value = true
    try {
      const { user, token } = await api.register(payload)
      setToken(token)
      currentUser.value = user
      return user
    } finally {
      loading.value = false
    }
  }

  async function logout(): Promise<void> {
    clearToken()
    currentUser.value = null
    router.push({ name: 'login' })
  }

  async function updateProfile(
    patch: Partial<Pick<IUser, 'name' | 'email' | 'avatar'>>,
  ): Promise<void> {
    currentUser.value = await api.updateProfile(patch)
  }

  async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await api.changePassword(oldPassword, newPassword)
  }

  async function deleteAccount(): Promise<void> {
    await api.deleteAccount()
    clearToken()
    currentUser.value = null
    router.push({ name: 'login' })
  }

  return {
    currentUser,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    deleteAccount,
  }
}
