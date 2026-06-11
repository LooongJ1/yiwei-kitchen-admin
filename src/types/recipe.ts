export type AdminRecipeStatus = 'draft' | 'published' | 'hidden' | 'offline' | 'deleted'

export interface AdminRecipeQuery {
  page: number
  pageSize: number
  keyword?: string
  status?: AdminRecipeStatus
  isFeatured?: boolean
  creatorId?: string
  familyId?: string
  createdFrom?: string
  createdTo?: string
}

export interface AdminRecipeListItem {
  id: string
  title: string
  coverUrl?: string | null
  creatorNickname?: string | null
  familyName?: string | null
  category?: string | null
  status: AdminRecipeStatus
  isFeatured: boolean
  createdAt: string
  updatedAt: string
}

export interface AdminRecipeDetail extends AdminRecipeListItem {
  description?: string | null
  difficulty?: string | null
  cookingTime?: number | null
  visibility?: string
  source?: string
  notes?: string | null
  creator?: {
    id: string
    nickname?: string | null
  }
  family?: {
    id: string
    name: string
  } | null
  offlineReason?: string | null
  offlineAt?: string | null
  deletedAt?: string | null
  ingredients?: Array<{
    id?: string
    name?: string
    amount?: number | null
    unit?: string | null
    category?: string | null
  }>
  steps?: Array<{
    id?: string
    stepOrder?: number
    text?: string
    imageUrl?: string | null
  }>
}
