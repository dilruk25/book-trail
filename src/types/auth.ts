export type UserRole = 'member' | 'admin'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AuthSession {
  user: AuthUser
  token: string
}
