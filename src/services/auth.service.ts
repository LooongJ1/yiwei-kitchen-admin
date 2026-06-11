import type { AxiosResponse } from 'axios'
import { http } from './http'
import type { ApiResponse } from '../types/api'
import type {
  AdminDashboardSummary,
  AdminLoginRequest,
  AdminLoginResponse,
  AdminProfile
} from '../types/admin'

function unwrap<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data
}

export const authService = {
  async login(payload: AdminLoginRequest): Promise<AdminLoginResponse> {
    const response = await http.post<ApiResponse<AdminLoginResponse>>('/admin/auth/login', payload)
    return unwrap(response)
  },

  async getCurrentAdmin(): Promise<AdminProfile> {
    const response = await http.get<ApiResponse<AdminProfile>>('/admin/auth/me')
    return unwrap(response)
  },

  async logout(): Promise<void> {
    await http.post<ApiResponse<null>>('/admin/auth/logout')
  },

  async getDashboardSummary(): Promise<AdminDashboardSummary> {
    const response = await http.get<ApiResponse<AdminDashboardSummary>>(
      '/admin/dashboard/summary'
    )
    return unwrap(response)
  }
}
