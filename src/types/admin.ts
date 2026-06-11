export type AdminRoleCode = 'super_admin' | 'operator' | 'viewer'

export interface AdminProfile {
  id: string
  username: string
  displayName: string
  roleCode: AdminRoleCode
  permissions: string[]
}

export interface AdminLoginRequest {
  username: string
  password: string
}

export interface AdminLoginResponse {
  token: string
  admin: AdminProfile
}

export interface AdminDashboardSummary {
  totalUsers: number
  todayNewUsers: number
  totalFamilies: number
  totalRecipes: number
  todayNewRecipes: number
  totalIngredients: number
  totalShoppingLists: number
  totalFiles: number
}
