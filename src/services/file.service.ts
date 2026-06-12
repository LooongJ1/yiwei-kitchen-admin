import type { AxiosResponse } from 'axios'
import { http } from './http'
import type { ApiResponse, PageResult } from '../types/api'
import type { AdminFileDetail, AdminFileListItem, AdminFileQuery } from '../types/file'
import { compactQuery } from '../utils/format'

function unwrap<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data
}

export const fileService = {
  async getFiles(query: AdminFileQuery): Promise<PageResult<AdminFileListItem>> {
    const response = await http.get<ApiResponse<PageResult<AdminFileListItem>>>('/admin/files', {
      params: compactQuery(query)
    })
    return unwrap(response)
  },

  async getFileDetail(id: string): Promise<AdminFileDetail> {
    const response = await http.get<ApiResponse<AdminFileDetail>>(`/admin/files/${id}`)
    return unwrap(response)
  },

  async markFileAbnormal(id: string, reason: string): Promise<void> {
    await http.post<ApiResponse<AdminFileDetail>>(`/admin/files/${id}/mark-abnormal`, { reason })
  }
}
