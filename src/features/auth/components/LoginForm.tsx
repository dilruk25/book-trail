import { useState, type FormEvent } from 'react'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import InputField from '../../../components/ui/InputField.tsx'
import { DEMO_ACCOUNTS, validateLoginForm } from '../../../services/authService.ts'
import { useAuthState } from '../../../stores/useAuthStore.ts'
import { useAuthRedirect } from '../hooks/useAuthRedirect.ts'
import AuthFormShell from './AuthFormShell.tsx'

const LoginForm = () => {
  const { login } = useAuthState()
  const { fromState, successMessage, isRedirecting, startRedirect } = useAuthRedirect()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState({ email: false, password: false })

  const clearAuthError = () => setAuthError(null)

  const validation = validateLoginForm({ email, password })
  const emailError = touched.email ? validation.errors.email : undefined
  const passwordError = touched.password ? validation.errors.password : undefined
  const isFormLocked = isSubmitting || isRedirecting
  const isDisabled = !validation.isValid || isFormLocked

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched({ email: true, password: true })

    if (!validation.isValid || isFormLocked) {
      return
    }

    setIsSubmitting(true)
    setAuthError(null)
    try {
      const session = await login({ email, password })
      startRedirect(
        `Welcome back, ${session.user.name}. Taking you to your library…`,
        session.user.role,
      )
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUseDemoAccount = (demoEmail: string, demoPassword: string) => {
    clearAuthError()
    setEmail(demoEmail)
    setPassword(demoPassword)
    setTouched({ email: true, password: true })
  }

  return (
    <AuthFormShell
      eyebrow="Member sign in"
      title="Welcome back."
      subtitle="Sign in to borrow books, manage your reading shelf, or open your account."
      footerPrompt="New to BookTrail?"
      footerLinkLabel="Join the library"
      footerLinkTo="/register"
      footerLinkState={fromState ? { from: fromState } : undefined}
    >
      {authError && (
        <Feedback compact variant="error" title="Sign in unsuccessful" message={authError} />
      )}

      {successMessage && (
        <Feedback compact variant="success" title="Signed in" message={successMessage} />
      )}

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
        <InputField
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="name@example.com"
          value={email}
          disabled={isFormLocked}
          error={emailError}
          onChange={(event) => {
            if (authError) {
              clearAuthError()
            }
            setEmail(event.target.value)
          }}
          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
        />

        <InputField
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          showPasswordToggle
          placeholder="Enter your password"
          value={password}
          disabled={isFormLocked}
          error={passwordError}
          onChange={(event) => {
            if (authError) {
              clearAuthError()
            }
            setPassword(event.target.value)
          }}
          onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
        />

        <Button type="submit" variant="primary" disabled={isDisabled} className="mt-[4px] w-full">
          {isSubmitting ? 'Signing in...' : 'Log in'}
        </Button>
      </form>

      <div className="flex flex-col gap-[10px] rounded-[12px] border border-[var(--color-demo-border)] bg-[var(--color-demo-bg)] p-[16px]">
        <p className="text-[12px] leading-[1.45] font-semibold text-[var(--color-demo-text)]">
          Demo accounts (simulated)
        </p>
        <div className="flex flex-col gap-[8px]">
          {DEMO_ACCOUNTS.map((account) => (
            <div
              key={account.email}
              className="flex flex-wrap items-center justify-between gap-[8px] text-[12px] leading-[1.45] text-[var(--color-demo-text)]"
            >
              <span>
                <strong className="font-semibold">{account.label}:</strong> {account.email} /{' '}
                {account.demoPassword}
              </span>
              <button
                type="button"
                disabled={isFormLocked}
                onClick={() => handleUseDemoAccount(account.email, account.demoPassword)}
                className="min-h-[36px] cursor-pointer rounded-[6px] border border-[var(--color-demo-border)] bg-[var(--color-surface)] px-[10px] py-[4px] text-[12px] font-medium text-[var(--color-demo-text)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Use {account.role}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AuthFormShell>
  )
}

export default LoginForm
