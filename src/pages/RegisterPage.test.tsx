import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as authService from '../services/authService.ts'
import { useAuthStore } from '../stores/useAuthStore.ts'
import RegisterPage from './RegisterPage.tsx'

const renderRegisterAt = (
  initialEntry: string | { pathname: string; state?: unknown } = '/register',
) =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<p>Home Destination</p>} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<p>Login Destination</p>} />
        <Route path="/books/:id" element={<p>Book Details Destination</p>} />
      </Routes>
    </MemoryRouter>,
  )

describe('RegisterPage', () => {
  beforeEach(() => {
    authService.resetSimulatedAuthAccounts()
    useAuthStore.getState().clearSession()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    authService.resetSimulatedAuthAccounts()
    useAuthStore.getState().clearSession()
  })

  it('validates full name, email, password min length, and confirmation matching', async () => {
    const user = userEvent.setup()
    renderRegisterAt()

    const nameInput = screen.getByLabelText(/full name/i)
    const emailInput = screen.getByLabelText(/email address/i)
    const passwordInput = screen.getByLabelText(/^password/i)
    const confirmInput = screen.getByLabelText(/^confirm password/i)
    const submitButton = screen.getByRole('button', { name: 'Create account' })

    expect(submitButton).toBeDisabled()

    await user.type(nameInput, 'A')
    await user.tab()
    expect(screen.getByText('Full name must be at least 2 characters.')).toBeInTheDocument()

    await user.type(emailInput, 'bad-email')
    await user.tab()
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()

    await user.type(passwordInput, 'short')
    await user.tab()
    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument()

    await user.clear(passwordInput)
    await user.type(passwordInput, 'ValidPass123!')
    await user.type(confirmInput, 'DifferentPass!')
    await user.tab()
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
    expect(submitButton).toBeDisabled()

    await user.clear(nameInput)
    await user.type(nameInput, 'Maya Lin')
    await user.clear(emailInput)
    await user.type(emailInput, 'maya@booktrail.org')
    await user.clear(confirmInput)
    await user.type(confirmInput, 'ValidPass123!')

    expect(submitButton).toBeEnabled()
  })

  it('toggles visibility on both password and confirm password fields', async () => {
    const user = userEvent.setup()
    renderRegisterAt()

    const passwordInput = screen.getByLabelText(/^password/i)
    const confirmInput = screen.getByLabelText(/^confirm password/i)

    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(passwordInput).toHaveAttribute('type', 'text')
    expect(confirmInput).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Show confirm password' }))
    expect(confirmInput).toHaveAttribute('type', 'text')
  })

  it('shows loading state, creates a member account, and redirects to intended destination', async () => {
    const user = userEvent.setup()
    let resolveRegister!: (value: Awaited<ReturnType<typeof authService.simulateRegister>>) => void
    vi.spyOn(authService, 'simulateRegister').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRegister = resolve
        }),
    )

    renderRegisterAt({
      pathname: '/register',
      state: { from: { pathname: '/books/BK-001' } },
    })

    await user.type(screen.getByLabelText(/full name/i), 'Maya Lin')
    await user.type(screen.getByLabelText(/email address/i), 'maya@booktrail.org')
    await user.type(screen.getByLabelText(/^password/i), 'ValidPass123!')
    await user.type(screen.getByLabelText(/^confirm password/i), 'ValidPass123!')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('button', { name: 'Creating account...' })).toBeDisabled()

    resolveRegister({
      user: {
        id: 'USR-2',
        name: 'Maya Lin',
        email: 'maya@booktrail.org',
        role: 'member',
      },
      token: 'bt-sim-member-test',
    })

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('Welcome to BookTrail, Maya Lin')
    expect(useAuthStore.getState().user?.role).toBe('member')

    await waitFor(() => {
      expect(screen.getByText('Book Details Destination')).toBeInTheDocument()
    })
  })

  it('displays inline error feedback without alert dialogs when email is already registered', async () => {
    const user = userEvent.setup()
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})

    renderRegisterAt()

    await user.type(screen.getByLabelText(/full name/i), 'Alex Clone')
    await user.type(screen.getByLabelText(/email address/i), 'alex@booktrail.org')
    await user.type(screen.getByLabelText(/^password/i), 'ValidPass123!')
    await user.type(screen.getByLabelText(/^confirm password/i), 'ValidPass123!')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('An account with this email already exists.')
    expect(alertSpy).not.toHaveBeenCalled()
  })
})
