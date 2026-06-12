export type IngredientExpiryStatus = 'normal' | 'expiring' | 'expired'

export interface AdminIngredientQuery {
  page: number
  pageSize: number
  keyword?: string
  userId?: string
  familyId?: string
  category?: string
  expiryStatus?: IngredientExpiryStatus
}

export interface AdminIngredientListItem {
  id: string
  name: string
  ownerNickname?: string | null
  familyName?: string | null
  quantity?: number | null
  unit?: string | null
  category?: string | null
  expiryDate?: string | null
  expiryStatus?: IngredientExpiryStatus | null
  createdAt: string
  updatedAt?: string | null
}

export interface AdminIngredientDetail extends AdminIngredientListItem {
  family?: {
    id: string
    name: string
  } | null
  owner?: {
    id: string
    nickname?: string | null
  } | null
}
