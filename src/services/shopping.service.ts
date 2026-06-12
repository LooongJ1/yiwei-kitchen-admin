import type { AxiosResponse } from 'axios'
import { http } from './http'
import type { ApiResponse, PageResult } from '../types/api'
import type {
  AdminShoppingListDetail,
  AdminShoppingListItem,
  AdminShoppingListQuery
} from '../types/shopping'
import { compactQuery } from '../utils/format'

function unwrap<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data
}

export const shoppingService = {
  async getShoppingLists(query: AdminShoppingListQuery): Promise<PageResult<AdminShoppingListItem>> {
    const response = await http.get<ApiResponse<PageResult<AdminShoppingListItem>>>(
      '/admin/shopping-lists',
      { params: compactQuery(query) }
    )
    return unwrap(response)
  },

  async getShoppingListDetail(id: string): Promise<AdminShoppingListDetail> {
    const response = await http.get<ApiResponse<AdminShoppingListDetail>>(
      `/admin/shopping-lists/${id}`
    )
    return unwrap(response)
  }
}
