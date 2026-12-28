import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { simulateLogin, simulateRegister } from '../services/authService.ts'
import { recordMemberLogin, registerMemberRecord } from '../services/memberService.ts'
import type { AuthSession, AuthUser, LoginCredentials, RegisterPayload } from '../types/auth.ts'

interface AuthState {
  user: AuthUser | null
  token: string | null
  isSubmitting: boolean
  authError: string | null
  setSession: (session: AuthSession) => void
  clearSession: () => void
  clearAuthError: () => void
  login: (credentials: LoginCredentials) => Promise<AuthSession>
  register: (payload: RegisterPayload) => Promise<AuthSession>
}

let authAttemptId = 0

/**
 * Zustand store managing BookTrail's simulated client-side authentication session.
 *
 * Security & Storage Notes (Coursework Architecture):
 * - Session state (`user`, simulated `token`) is kept strictly in Zustand memory rather than
 *   `localStorage` so no auth token or user record is persisted across browser storage.
 * - Passwords are never stored in Zustand state, `localStorage`, or `sessionStorage`.
 * - Because there is no backend server, all credential checks, simulated tokens (`bt-sim-*`),
 *   and role guards (`member` / `admin`) run in client memory only and are NOT cryptographically
 *   tamper-proof or XSS-resistant. Production systems must issue `HttpOnly`, `Secure`, `SameSite`
 *   session cookies and enforce authorization on the server.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isSubmitting: false,
  authError: null,
  setSession: ({ user, token }) => {
    authAttemptId += 1
    set({ user, token, authError: null })
  },
  clearSession: () => {
    authAttemptId += 1
    set({ user: null, token: null, authError: null, isSubmitting: false })
  },
  clearAuthError: () => set({ authError: null }),
  login: async (credentials) => {
    const attemptId = ++authAttemptId
    set({ isSubmitting: true, authError: null })
    try {
      const session = await simulateLogin(credentials)
      if (attemptId !== authAttemptId) {
        return session
      }
      recordMemberLogin(session.user)
      set({
        user: session.user,
        token: session.token,
        isSubmitting: false,
        authError: null,
      })
      return session
    } catch (error) {
      if (attemptId === authAttemptId) {
        const message =
          error instanceof Error ? error.message : 'Unable to sign in. Please try again.'
        set({ isSubmitting: false, authError: message })
      }
      throw error
    }
  },
  register: async (payload) => {
    const attemptId = ++authAttemptId
    set({ isSubmitting: true, authError: null })
    try {
      const session = await simulateRegister(payload)
      if (attemptId !== authAttemptId) {
        return session
      }
      registerMemberRecord(session.user)
      set({
        user: session.user,
        token: session.token,
        isSubmitting: false,
        authError: null,
      })
      return session
    } catch (error) {
      if (attemptId === authAttemptId) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to create your account. Please try again.'
        set({ isSubmitting: false, authError: message })
      }
      throw error
    }
  },
}))

/** Shallow-selected auth session state and actions. */
export const useAuthState = () =>
  useAuthStore(
    useShallow((state) => ({
      user: state.user,
      token: state.token,
      isAuthenticated: Boolean(state.user && state.token),
      isSubmitting: state.isSubmitting,
      authError: state.authError,
      setSession: state.setSession,
      clearSession: state.clearSession,
      clearAuthError: state.clearAuthError,
      login: state.login,
      register: state.register,
    })),
  )
