import type { AxiosResponse } from 'axios'
import { http } from './http'
import type { ApiResponse, PageResult } from '../types/api'
import type { AdminFamilyDetail, AdminFamilyListItem, AdminFamilyQuery } from '../types/family'
import { compactQuery } from '../utils/format'

function unwrap<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data
}

export const familyService = {
  async getFamilies(query: AdminFamilyQuery): Promise<PageResult<AdminFamilyListItem>> {
    const response = await http.get<ApiResponse<PageResult<AdminFamilyListItem>>>(
      '/admin/families',
      { params: compactQuery(query) }
    )
    return unwrap(response)
  },

  async getFamilyDetail(id: string): Promise<AdminFamilyDetail> {
    const response = await http.get<ApiResponse<AdminFamilyDetail>>(`/admin/families/${id}`)
    return unwrap(response)
  }
}
