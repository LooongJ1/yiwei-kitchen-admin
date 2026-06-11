import { ElMessage } from 'element-plus'
import axios from 'axios'
import { clearStoredAuth, getStoredToken } from '../utils/auth'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000
})

http.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.message || error.message || '请求失败'

    if (status === 401) {
      clearStoredAuth()
      if (window.location.pathname !== '/login') {
        ElMessage.warning('登录状态已失效，请重新登录')
        window.location.assign('/login')
      }
      return Promise.reject(error)
    }

    ElMessage.error(status === 403 ? '无权限操作' : message)
    return Promise.reject(error)
  }
)
