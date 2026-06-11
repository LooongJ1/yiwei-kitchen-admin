import { defineStore } from 'pinia'
import { authService } from '../services/auth.service'
import type { AdminProfile } from '../types/admin'
import { clearStoredAuth, getStoredToken, setStoredToken } from '../utils/auth'

interface AuthState {
  token: string | null
  admin: AdminProfile | null
  initialized: boolean
  loading: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: getStoredToken(),
    admin: null,
    initialized: false,
    loading: false
  }),

  getters: {
    permissions: (state) => state.admin?.permissions ?? [],
    isAuthenticated: (state) => Boolean(state.token)
  },

  actions: {
    async login(username: string, password: string) {
      this.loading = true
      try {
        const result = await authService.login({ username, password })
        this.token = result.token
        this.admin = result.admin
        this.initialized = true
        setStoredToken(result.token)
      } finally {
        this.loading = false
      }
    },

    async fetchCurrentAdmin() {
      if (!this.token) {
        this.clearAuth()
        return null
      }

      this.loading = true
      try {
        this.admin = await authService.getCurrentAdmin()
        this.initialized = true
        return this.admin
      } catch (error) {
        this.clearAuth()
        throw error
      } finally {
        this.loading = false
      }
    },

    async logout() {
      try {
        if (this.token) {
          await authService.logout()
        }
      } finally {
        this.clearAuth()
      }
    },

    clearAuth() {
      this.token = null
      this.admin = null
      this.initialized = true
      clearStoredAuth()
    },

    hasPermission(permission: string) {
      return this.permissions.includes(permission)
    }
  }
})
