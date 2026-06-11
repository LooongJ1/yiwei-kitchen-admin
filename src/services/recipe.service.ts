import type { AxiosResponse } from 'axios'
import { http } from './http'
import type { ApiResponse, PageResult } from '../types/api'
import type { AdminRecipeDetail, AdminRecipeListItem, AdminRecipeQuery } from '../types/recipe'
import { compactQuery } from '../utils/format'

function unwrap<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data
}

export const recipeService = {
  async getRecipes(query: AdminRecipeQuery): Promise<PageResult<AdminRecipeListItem>> {
    const response = await http.get<ApiResponse<PageResult<AdminRecipeListItem>>>(
      '/admin/recipes',
      { params: compactQuery(query) }
    )
    return unwrap(response)
  },

  async getRecipeDetail(id: string): Promise<AdminRecipeDetail> {
    const response = await http.get<ApiResponse<AdminRecipeDetail>>(`/admin/recipes/${id}`)
    return unwrap(response)
  },

  async featureRecipe(id: string): Promise<void> {
    await http.post<ApiResponse<AdminRecipeDetail>>(`/admin/recipes/${id}/feature`)
  },

  async unfeatureRecipe(id: string): Promise<void> {
    await http.post<ApiResponse<AdminRecipeDetail>>(`/admin/recipes/${id}/unfeature`)
  },

  async offlineRecipe(id: string, reason: string): Promise<void> {
    await http.post<ApiResponse<AdminRecipeDetail>>(`/admin/recipes/${id}/offline`, { reason })
  },

  async restoreRecipe(id: string): Promise<void> {
    await http.post<ApiResponse<AdminRecipeDetail>>(`/admin/recipes/${id}/restore`)
  },

  async deleteRecipe(id: string): Promise<void> {
    await http.post<ApiResponse<AdminRecipeDetail>>(`/admin/recipes/${id}/delete`)
  }
}
