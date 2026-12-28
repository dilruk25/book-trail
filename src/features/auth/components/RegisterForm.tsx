import { useState, type FormEvent } from 'react'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import InputField from '../../../components/ui/InputField.tsx'
import { MIN_PASSWORD_LENGTH, validateRegisterForm } from '../../../services/authService.ts'
import { useAuthState } from '../../../stores/useAuthStore.ts'
import { useAuthRedirect } from '../hooks/useAuthRedirect.ts'
import AuthFormShell from './AuthFormShell.tsx'

const RegisterForm = () => {
  const { register } = useAuthState()
  const { fromState, successMessage, isRedirecting, startRedirect } = useAuthRedirect()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  })

  const clearAuthError = () => setAuthError(null)

  const validation = validateRegisterForm({ name, email, password, confirmPassword })
  const nameError = touched.name ? validation.errors.name : undefined
  const emailError = touched.email ? validation.errors.email : undefined
  const passwordError = touched.password ? validation.errors.password : undefined
  const confirmPasswordError = touched.confirmPassword
    ? validation.errors.confirmPassword
    : undefined

  const isFormLocked = isSubmitting || isRedirecting
  const isDisabled = !validation.isValid || isFormLocked

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    })

    if (!validation.isValid || isFormLocked) {
      return
    }

    setIsSubmitting(true)
    setAuthError(null)
    try {
      const session = await register({ name, email, password, confirmPassword })
      startRedirect(
        `Welcome to BookTrail, ${session.user.name}. Your membership is ready…`,
        session.user.role,
      )
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to create your account. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthFormShell
      eyebrow="New membership"
      title="Join the library."
      subtitle="Create a free BookTrail reader account to borrow up to three books at a time."
      footerPrompt="Already have a BookTrail account?"
      footerLinkLabel="Log in"
      footerLinkTo="/login"
      footerLinkState={fromState ? { from: fromState } : undefined}
    >
      {authError && (
        <Feedback compact variant="error" title="Registration unsuccessful" message={authError} />
      )}

      {successMessage && (
        <Feedback compact variant="success" title="Account created" message={successMessage} />
      )}

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
        <InputField
          label="Full name"
          type="text"
          name="name"
          autoComplete="name"
          required
          placeholder="Kasun Liyanage"
          value={name}
          disabled={isFormLocked}
          error={nameError}
          onChange={(event) => {
            if (authError) {
              clearAuthError()
            }
            setName(event.target.value)
          }}
          onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
        />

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
          autoComplete="new-password"
          required
          showPasswordToggle
          placeholder="At least 8 characters"
          helperText={`Use at least ${MIN_PASSWORD_LENGTH} characters.`}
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

        <InputField
          label="Confirm password"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          showPasswordToggle
          placeholder="Re-enter your password"
          value={confirmPassword}
          disabled={isFormLocked}
          error={confirmPasswordError}
          onChange={(event) => {
            if (authError) {
              clearAuthError()
            }
            setConfirmPassword(event.target.value)
          }}
          onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
        />

        <Button type="submit" variant="primary" disabled={isDisabled} className="mt-[4px] w-full">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
    </AuthFormShell>
  )
}

export default RegisterForm
