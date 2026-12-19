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

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export interface LoginFieldErrors {
  email?: string
  password?: string
}

export interface RegisterFieldErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export interface ValidationResult<TErrors> {
  isValid: boolean
  errors: TErrors
}

export interface DemoAccountInfo {
  id: string
  role: UserRole
  label: string
  name: string
  email: string
  demoPassword: string
}
