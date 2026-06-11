import { defineStore } from 'pinia'
import type { AdminProfile } from '../types/admin'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null as string | null,
    admin: null as AdminProfile | null
  })
})
