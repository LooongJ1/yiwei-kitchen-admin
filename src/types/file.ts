export interface AdminFileQuery {
  page: number
  pageSize: number
  keyword?: string
  businessType?: string
  userId?: string
  mimeType?: string
  createdFrom?: string
  createdTo?: string
  isAbnormal?: boolean
}

export interface AdminFileListItem {
  id: string
  url: string
  businessType?: string | null
  businessId?: string | null
  mimeType?: string | null
  size?: number | null
  uploaderNickname?: string | null
  createdAt: string
  isAbnormal: boolean
}

export interface AdminFileDetail extends AdminFileListItem {
  abnormalReason?: string | null
  abnormalMarkedAt?: string | null
  family?: {
    id: string
    name: string
  } | null
}
