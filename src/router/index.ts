import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { routes } from './routes'

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  const appTitle = import.meta.env.VITE_APP_TITLE || '一味厨房管理端'
  document.title = to.meta.title ? `${String(to.meta.title)} - ${appTitle}` : appTitle

  if (to.meta.guestOnly && authStore.token) {
    if (!authStore.admin) {
      try {
        await authStore.fetchCurrentAdmin()
      } catch {
        return true
      }
    }
    return { name: 'dashboard' }
  }

  if (!to.meta.requiresAuth) {
    return true
  }

  if (!authStore.token) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (!authStore.admin) {
    try {
      await authStore.fetchCurrentAdmin()
    } catch {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
  }

  const permission = to.meta.permission
  if (typeof permission === 'string' && !authStore.hasPermission(permission)) {
    return { name: 'dashboard' }
  }

  return true
})

export default router
