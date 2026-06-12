export interface AdminFamilyQuery {
  page: number
  pageSize: number
  keyword?: string
  status?: string
  createdFrom?: string
  createdTo?: string
}

export interface AdminFamilyListItem {
  id: string
  name: string
  ownerNickname?: string | null
  memberCount: number
  recipeCount: number
  ingredientCount: number
  shoppingListCount: number
  status: string
  createdAt: string
}

export interface AdminFamilyDetail extends AdminFamilyListItem {
  members?: Array<{
    id: string
    nickname?: string | null
    role?: string | null
  }>
  recipes?: Array<{
    id: string
    title: string
    status?: string | null
    createdAt?: string | null
  }>
  ingredients?: Array<{
    id: string
    name: string
    quantity?: number | null
    unit?: string | null
  }>
  shoppingLists?: Array<{
    id: string
    name: string
    itemCount?: number | null
    createdAt?: string | null
  }>
}
