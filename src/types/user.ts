export type AdminUserStatus = 'active' | 'disabled'

export interface AdminUserQuery {
  page: number
  pageSize: number
  keyword?: string
  status?: AdminUserStatus
  createdFrom?: string
  createdTo?: string
}

export interface AdminUserListItem {
  id: string
  nickname: string | null
  loginIdentifier?: string | null
  status: AdminUserStatus
  createdAt: string
  lastLoginAt?: string | null
  familyCount: number
  recipeCount: number
}

export interface AdminUserDetail extends AdminUserListItem {
  avatarUrl?: string | null
  disabledReason?: string | null
  disabledAt?: string | null
  updatedAt?: string
  families?: Array<{
    id: string
    name: string
    role?: string
    status?: string
    createdAt?: string
  }>
  recipes?: Array<{
    id: string
    title: string
    status?: string
    isFeatured?: boolean
    createdAt?: string
    updatedAt?: string
  }>
}
