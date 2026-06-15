export type IngredientCatalogStatus = 'enabled' | 'disabled'

export interface IngredientCatalogQuery {
  page: number
  pageSize: number
  keyword?: string
  category?: string
  status?: IngredientCatalogStatus
}

export interface IngredientCatalogListItem {
  id: string
  name: string
  aliases?: string[]
  category?: string | null
  defaultUnit?: string | null
  defaultShelfLife?: number | null
  storageTip?: string | null
  sortOrder: number
  status: IngredientCatalogStatus
  createdAt: string
  updatedAt: string
}

export interface IngredientCatalogDetail extends IngredientCatalogListItem {}

export interface CreateIngredientCatalogPayload {
  name: string
  aliases?: string[]
  category?: string
  defaultUnit?: string
  defaultShelfLife?: number
  storageTip?: string
  sortOrder?: number
}

export interface UpdateIngredientCatalogPayload {
  name?: string
  aliases?: string[]
  category?: string
  defaultUnit?: string
  defaultShelfLife?: number
  storageTip?: string
  sortOrder?: number
}
