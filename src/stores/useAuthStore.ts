import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { simulateLogin, simulateRegister } from '../services/authService.ts'
import { recordMemberLogin, registerMemberRecord } from '../services/memberService.ts'
import type { AuthSession, AuthUser, LoginCredentials, RegisterPayload } from '../types/auth.ts'

interface AuthState {
  user: AuthUser | null
  token: string | null
  setSession: (session: AuthSession) => void
  clearSession: () => void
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
  setSession: ({ user, token }) => {
    authAttemptId += 1
    set({ user, token })
  },
  clearSession: () => {
    authAttemptId += 1
    set({ user: null, token: null })
  },
  login: async (credentials) => {
    const attemptId = ++authAttemptId
    const session = await simulateLogin(credentials)
    if (attemptId !== authAttemptId) {
      return session
    }
    recordMemberLogin(session.user)
    set({ user: session.user, token: session.token })
    return session
  },
  register: async (payload) => {
    const attemptId = ++authAttemptId
    const session = await simulateRegister(payload)
    if (attemptId !== authAttemptId) {
      return session
    }
    registerMemberRecord(session.user)
    set({ user: session.user, token: session.token })
    return session
  },
}))

/** Shallow-selected auth session state and actions. */
export const useAuthState = () =>
  useAuthStore(
    useShallow((state) => ({
      user: state.user,
      token: state.token,
      isAuthenticated: Boolean(state.user && state.token),
      setSession: state.setSession,
      clearSession: state.clearSession,
      login: state.login,
      register: state.register,
    })),
  )
