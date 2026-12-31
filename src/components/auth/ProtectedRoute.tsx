import { useState, type ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { resolvePostAuthDestination } from '../../services/authService.ts'
import { useAuthStore } from '../../stores/useAuthStore.ts'
import type { UserRole } from '../../types/auth.ts'

export interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
  redirectTo?: string
  unauthorizedRedirectTo?: string
  children?: ReactNode
}

/**
 * Route guard that enforces simulated authentication and optional role-based access.
 * Redirects unauthenticated visitors to `/login` while preserving `location.state.from`.
 */
export const ProtectedRoute = ({
  allowedRoles,
  redirectTo = '/login',
  unauthorizedRedirectTo = '/',
  children,
}: ProtectedRouteProps) => {
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => Boolean(state.user && state.token))

  if (!isAuthenticated || !user) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={unauthorizedRedirectTo}
        replace
        state={{ accessDeniedFrom: location.pathname }}
      />
    )
  }

  return children ? <>{children}</> : <Outlet />
}

export interface GuestRouteProps {
  children?: ReactNode
}

const GuestRouteBoundary = ({ children }: GuestRouteProps) => {
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => Boolean(state.user && state.token))
  const [startedAsGuest] = useState(() => !isAuthenticated)

  if (isAuthenticated && user && !startedAsGuest) {
    const fromState = (location.state as { from?: unknown } | null)?.from
    const destination = resolvePostAuthDestination(fromState, user.role)
    return <Navigate to={destination} replace />
  }

  return children ? <>{children}</> : <Outlet />
}

/**
 * Route guard for Login and Register pages.
 * Keyed by pathname so switching between `/login` and `/register` always re-evaluates auth state.
 */
export const GuestRoute = ({ children }: GuestRouteProps) => {
  const { pathname } = useLocation()
  return <GuestRouteBoundary key={pathname}>{children}</GuestRouteBoundary>
}
