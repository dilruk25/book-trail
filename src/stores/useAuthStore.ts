import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { AuthSession, AuthUser } from '../types/auth.ts'

interface AuthState {
  user: AuthUser | null
  token: string | null
  setSession: (session: AuthSession) => void
  clearSession: () => void
}

/** Zustand store managing simulated client-side authentication session state. */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  setSession: ({ user, token }) => set({ user, token }),
  clearSession: () => set({ user: null, token: null }),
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
    })),
  )
