import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { resolvePostAuthDestination } from '../../../services/authService.ts'
import type { UserRole } from '../../../types/auth.ts'

const POST_AUTH_REDIRECT_DELAY_MS = 150

/**
 * Shared post-authentication redirect and error-cleanup hook for Login and Register forms.
 * Keeps a brief success message visible before replacing history with the resolved route.
 */
export const useAuthRedirect = (clearAuthError: () => void) => {
  const location = useLocation()
  const navigate = useNavigate()
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [pendingDestination, setPendingDestination] = useState<string | null>(null)

  const fromState = (location.state as { from?: unknown } | null)?.from

  useEffect(() => {
    return () => {
      clearAuthError()
    }
  }, [clearAuthError])

  useEffect(() => {
    if (!pendingDestination) {
      return
    }

    const timerId = setTimeout(() => {
      navigate(pendingDestination, { replace: true })
    }, POST_AUTH_REDIRECT_DELAY_MS)

    return () => {
      clearTimeout(timerId)
    }
  }, [navigate, pendingDestination])

  const startRedirect = (message: string, role: UserRole) => {
    setSuccessMessage(message)
    setPendingDestination(resolvePostAuthDestination(fromState, role))
  }

  return {
    fromState,
    successMessage,
    isRedirecting: Boolean(pendingDestination),
    startRedirect,
  }
}
