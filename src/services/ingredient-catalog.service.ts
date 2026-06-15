import type { AxiosResponse } from 'axios'
import { http } from './http'
import type { ApiResponse, PageResult } from '../types/api'
import type {
  CreateIngredientCatalogPayload,
  IngredientCatalogDetail,
  IngredientCatalogListItem,
  IngredientCatalogQuery,
  UpdateIngredientCatalogPayload
} from '../types/ingredient-catalog'
import { compactQuery } from '../utils/format'

function unwrap<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data
}

export const ingredientCatalogService = {
  async getIngredientCatalogs(
    query: IngredientCatalogQuery
  ): Promise<PageResult<IngredientCatalogListItem>> {
    const response = await http.get<ApiResponse<PageResult<IngredientCatalogListItem>>>(
      '/admin/ingredient-catalogs',
      { params: compactQuery(query) }
    )
    return unwrap(response)
  },

  async getIngredientCatalogDetail(id: string): Promise<IngredientCatalogDetail> {
    const response = await http.get<ApiResponse<IngredientCatalogDetail>>(
      `/admin/ingredient-catalogs/${id}`
    )
    return unwrap(response)
  },

  async createIngredientCatalog(
    payload: CreateIngredientCatalogPayload
  ): Promise<IngredientCatalogDetail> {
    const response = await http.post<ApiResponse<IngredientCatalogDetail>>(
      '/admin/ingredient-catalogs',
      payload
    )
    return unwrap(response)
  },

  async updateIngredientCatalog(
    id: string,
    payload: UpdateIngredientCatalogPayload
  ): Promise<IngredientCatalogDetail> {
    const response = await http.patch<ApiResponse<IngredientCatalogDetail>>(
      `/admin/ingredient-catalogs/${id}`,
      payload
    )
    return unwrap(response)
  },

  async enableIngredientCatalog(id: string): Promise<void> {
    await http.post<ApiResponse<IngredientCatalogDetail>>(`/admin/ingredient-catalogs/${id}/enable`)
  },

  async disableIngredientCatalog(id: string): Promise<void> {
    await http.post<ApiResponse<IngredientCatalogDetail>>(`/admin/ingredient-catalogs/${id}/disable`)
  }
}
