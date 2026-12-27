import type { UserRole } from './auth.ts'

export type MemberStatus = 'active' | 'inactive'

export interface Member {
  id: string
  name: string
  email: string
  username?: string
  role: UserRole
  joinedAt: string
  status: MemberStatus
}

export interface MemberActivityRecord extends Member {
  lastLoginAt: string | null
  loginCount: number
}

export type MemberStatusFilter = 'all' | 'active' | 'inactive'
export type MemberRoleFilter = 'all' | 'member' | 'admin'
export type MemberSessionFilter = 'all' | 'signed-in' | 'not-signed-in'

export interface MemberFilterCriteria {
  searchQuery: string
  status: MemberStatusFilter
  role: MemberRoleFilter
  session: MemberSessionFilter
}

export interface GenreBreakdownItem {
  genre: string
  bookCount: number
  activeLoanCount: number
}

export type ActivityItemKind = 'loan' | 'return' | 'login' | 'member'

export interface AdminActivityItem {
  id: string
  kind: ActivityItemKind
  title: string
  detail: string
  timestamp: string
}
