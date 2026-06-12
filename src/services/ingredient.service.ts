import type { AxiosResponse } from 'axios'
import { http } from './http'
import type { ApiResponse, PageResult } from '../types/api'
import type {
  AdminIngredientDetail,
  AdminIngredientListItem,
  AdminIngredientQuery
} from '../types/ingredient'
import { compactQuery } from '../utils/format'

function unwrap<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data
}

export const ingredientService = {
  async getIngredients(query: AdminIngredientQuery): Promise<PageResult<AdminIngredientListItem>> {
    const response = await http.get<ApiResponse<PageResult<AdminIngredientListItem>>>(
      '/admin/ingredients',
      { params: compactQuery(query) }
    )
    return unwrap(response)
  },

  async getIngredientDetail(id: string): Promise<AdminIngredientDetail> {
    const response = await http.get<ApiResponse<AdminIngredientDetail>>(`/admin/ingredients/${id}`)
    return unwrap(response)
  }
}
