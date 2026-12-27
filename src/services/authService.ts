import type {
  AuthSession,
  AuthUser,
  DemoAccountInfo,
  LoginCredentials,
  LoginFieldErrors,
  RegisterFieldErrors,
  RegisterPayload,
  UserRole,
  ValidationResult,
} from '../types/auth.ts'

export const MIN_NAME_LENGTH = 2
export const MIN_PASSWORD_LENGTH = 8
const SIMULATED_AUTH_DELAY_MS = 100
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface SimulatedAccountRecord {
  user: AuthUser
  /**
   * Coursework-only demo credential field kept strictly in memory.
   * Never store real passwords or secrets in client-side code or browser storage.
   */
  demoPassword: string
}

/**
 * Public non-secret metadata for simulated coursework demo accounts.
 * Used to help evaluators test both member and admin roles without a backend.
 */
export const DEMO_ACCOUNTS: readonly DemoAccountInfo[] = [
  {
    id: 'USR-1',
    role: 'member',
    label: 'Member demo',
    name: 'Dilruk Jayasinghe',
    email: 'dilruk@gmail.com',
    demoPassword: 'Reader123!',
  },
  {
    id: 'ADM-1',
    role: 'admin',
    label: 'Admin demo',
    name: 'Kamal Dassanayake',
    email: 'kamal24@gmail.com',
    demoPassword: 'Admin123!',
  },
]

const createInitialAccounts = (): Map<string, SimulatedAccountRecord> =>
  new Map(
    DEMO_ACCOUNTS.map(({ id, name, email, role, demoPassword }) => [
      email,
      {
        user: { id, name, email, role },
        demoPassword,
      },
    ]),
  )

let simulatedAccounts = createInitialAccounts()
let userSequence = 1
let tokenSequence = 0

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

const normalizeEmail = (email: string): string => email.trim().toLowerCase()

const createSimulatedToken = (role: UserRole): string => {
  tokenSequence += 1
  return `bt-sim-${role}-${Date.now()}-${tokenSequence}`
}

/** Resets the in-memory simulated account registry to initial demo accounts (for tests). */
export const resetSimulatedAuthAccounts = (): void => {
  simulatedAccounts = createInitialAccounts()
  userSequence = 1
  tokenSequence = 0
}

/** Validates a user's full name for registration. */
export const validateFullName = (name: string): string | undefined => {
  const trimmed = name.trim()
  if (trimmed.length === 0) {
    return 'Full name is required.'
  }
  if (trimmed.length < MIN_NAME_LENGTH) {
    return `Full name must be at least ${MIN_NAME_LENGTH} characters.`
  }
  return undefined
}

/** Validates an email address for presence and format. */
export const validateEmail = (email: string): string | undefined => {
  const trimmed = email.trim()
  if (trimmed.length === 0) {
    return 'Email address is required.'
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address.'
  }
  return undefined
}

/** Validates a password for presence and optional minimum length. */
export const validatePassword = (
  password: string,
  options: { enforceMinLength?: boolean } = {},
): string | undefined => {
  if (password.trim().length === 0) {
    return 'Password is required.'
  }
  if (options.enforceMinLength && password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  return undefined
}

/** Validates that confirmation password is present and matches password. */
export const validateConfirmPassword = (
  password: string,
  confirmPassword: string,
): string | undefined => {
  if (confirmPassword.length === 0) {
    return 'Please confirm your password.'
  }
  if (confirmPassword !== password) {
    return 'Passwords do not match.'
  }
  return undefined
}

/** Validates Login form inputs. */
export const validateLoginForm = (values: LoginCredentials): ValidationResult<LoginFieldErrors> => {
  const errors: LoginFieldErrors = {}
  const emailError = validateEmail(values.email)
  const passwordError = validatePassword(values.password, { enforceMinLength: false })

  if (emailError) {
    errors.email = emailError
  }
  if (passwordError) {
    errors.password = passwordError
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

/** Validates Register form inputs. */
export const validateRegisterForm = (
  values: RegisterPayload,
): ValidationResult<RegisterFieldErrors> => {
  const errors: RegisterFieldErrors = {}
  const nameError = validateFullName(values.name)
  const emailError = validateEmail(values.email)
  const passwordError = validatePassword(values.password, { enforceMinLength: true })
  const confirmPasswordError = validateConfirmPassword(values.password, values.confirmPassword)

  if (nameError) {
    errors.name = nameError
  }
  if (emailError) {
    errors.email = emailError
  }
  if (passwordError) {
    errors.password = passwordError
  }
  if (confirmPasswordError) {
    errors.confirmPassword = confirmPasswordError
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Resolves a safe post-authentication redirect path based on `location.state.from` and role.
 * Rejects external/protocol-relative URLs, auth routes, and admin routes for non-admin users.
 */
export const resolvePostAuthDestination = (fromState: unknown, role: UserRole): string => {
  const fallback = role === 'admin' ? '/admin/dashboard' : '/'

  if (!fromState) {
    return fallback
  }

  let candidate = ''
  if (typeof fromState === 'string') {
    candidate = fromState
  } else if (typeof fromState === 'object' && 'pathname' in fromState) {
    const loc = fromState as { pathname?: unknown; search?: unknown; hash?: unknown }
    if (typeof loc.pathname === 'string') {
      const search = typeof loc.search === 'string' ? loc.search : ''
      const hash = typeof loc.hash === 'string' ? loc.hash : ''
      candidate = `${loc.pathname}${search}${hash}`
    }
  }

  if (!candidate.startsWith('/') || candidate.startsWith('//')) {
    return fallback
  }

  const pathnameOnly = candidate.split(/[?#]/)[0]
  if (pathnameOnly === '/login' || pathnameOnly === '/register') {
    return fallback
  }

  if ((pathnameOnly === '/admin' || pathnameOnly.startsWith('/admin/')) && role !== 'admin') {
    return '/'
  }

  return candidate
}

/**
 * Simulates an asynchronous login request against the in-memory account registry.
 * Throws a readable Error on invalid input or mismatched credentials.
 */
export const simulateLogin = async (credentials: LoginCredentials): Promise<AuthSession> => {
  await wait(SIMULATED_AUTH_DELAY_MS)

  const validation = validateLoginForm(credentials)
  if (!validation.isValid) {
    const firstError = validation.errors.email ?? validation.errors.password
    throw new Error(firstError ?? 'Please enter a valid email and password.')
  }

  const normalizedEmail = normalizeEmail(credentials.email)
  const record = simulatedAccounts.get(normalizedEmail)
  if (!record || record.demoPassword !== credentials.password) {
    throw new Error('Invalid email or password. Please check your details and try again.')
  }

  return {
    user: { ...record.user },
    token: createSimulatedToken(record.user.role),
  }
}

/**
 * Simulates an asynchronous member registration request.
 * Always assigns the `'member'` role; rejects duplicate email addresses.
 */
export const simulateRegister = async (payload: RegisterPayload): Promise<AuthSession> => {
  await wait(SIMULATED_AUTH_DELAY_MS)

  const validation = validateRegisterForm(payload)
  if (!validation.isValid) {
    const firstError =
      validation.errors.name ??
      validation.errors.email ??
      validation.errors.password ??
      validation.errors.confirmPassword
    throw new Error(firstError ?? 'Please complete all required registration fields.')
  }

  const normalizedEmail = normalizeEmail(payload.email)
  if (simulatedAccounts.has(normalizedEmail)) {
    throw new Error('An account with this email already exists.')
  }

  userSequence += 1
  const newUser: AuthUser = {
    id: `USR-${userSequence}`,
    name: payload.name.trim(),
    email: normalizedEmail,
    role: 'member',
  }

  simulatedAccounts.set(normalizedEmail, {
    user: newUser,
    demoPassword: payload.password,
  })

  return {
    user: { ...newUser },
    token: createSimulatedToken(newUser.role),
  }
}
