import type { AxiosResponse } from 'axios'
import { http } from './http'
import type { ApiResponse, PageResult } from '../types/api'
import type { AdminUserDetail, AdminUserListItem, AdminUserQuery } from '../types/user'
import { compactQuery } from '../utils/format'

function unwrap<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data
}

export const userService = {
  async getUsers(query: AdminUserQuery): Promise<PageResult<AdminUserListItem>> {
    const response = await http.get<ApiResponse<PageResult<AdminUserListItem>>>('/admin/users', {
      params: compactQuery(query)
    })
    return unwrap(response)
  },

  async getUserDetail(id: string): Promise<AdminUserDetail> {
    const response = await http.get<ApiResponse<AdminUserDetail>>(`/admin/users/${id}`)
    return unwrap(response)
  },

  async disableUser(id: string, reason: string): Promise<void> {
    await http.post<ApiResponse<AdminUserDetail>>(`/admin/users/${id}/disable`, { reason })
  },

  async restoreUser(id: string): Promise<void> {
    await http.post<ApiResponse<AdminUserDetail>>(`/admin/users/${id}/restore`)
  }
}
