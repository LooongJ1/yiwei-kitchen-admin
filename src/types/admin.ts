export interface AdminProfile {
  id: string
  username: string
  displayName: string
  roleCode: 'super_admin' | 'operator' | 'viewer'
  permissions: string[]
}
