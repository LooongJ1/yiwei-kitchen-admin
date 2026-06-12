export interface AdminShoppingListQuery {
  page: number
  pageSize: number
  keyword?: string
  userId?: string
  familyId?: string
  status?: string
}

export interface AdminShoppingListItem {
  id: string
  name: string
  ownerNickname?: string | null
  familyName?: string | null
  itemCount: number
  completedItemCount: number
  status?: string | null
  createdAt: string
  updatedAt?: string | null
}

export interface AdminShoppingListDetail extends AdminShoppingListItem {
  items?: Array<{
    id: string
    name: string
    quantity?: number | null
    unit?: string | null
    completed?: boolean | null
    relatedRecipe?: {
      id: string
      title: string
    } | null
  }>
}
