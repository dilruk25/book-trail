import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as authService from '../services/authService.ts'
import { useAuthStore } from '../stores/useAuthStore.ts'
import LoginPage from './LoginPage.tsx'

const renderLoginAt = (initialEntry: string | { pathname: string; state?: unknown } = '/login') =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<p>Home Destination</p>} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<p>Register Destination</p>} />
        <Route path="/books/:id" element={<p>Book Details Destination</p>} />
        <Route path="/admin/dashboard" element={<p>Admin Destination</p>} />
      </Routes>
    </MemoryRouter>,
  )

describe('LoginPage', () => {
  beforeEach(() => {
    authService.resetSimulatedAuthAccounts()
    useAuthStore.getState().clearSession()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    authService.resetSimulatedAuthAccounts()
    useAuthStore.getState().clearSession()
  })

  it('validates required fields and email format while keeping submit disabled until valid', async () => {
    const user = userEvent.setup()
    renderLoginAt()

    const emailInput = screen.getByLabelText(/email address/i)
    const passwordInput = screen.getByLabelText(/^password/i)
    const submitButton = screen.getByRole('button', { name: 'Log in' })

    expect(submitButton).toBeDisabled()

    await user.click(emailInput)
    await user.tab()
    expect(screen.getByText('Email address is required.')).toBeInTheDocument()
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')

    await user.type(emailInput, 'invalid-email')
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()

    await user.clear(emailInput)
    await user.type(emailInput, 'alex@booktrail.org')
    expect(screen.queryByText('Enter a valid email address.')).not.toBeInTheDocument()

    await user.click(passwordInput)
    await user.tab()
    expect(screen.getByText('Password is required.')).toBeInTheDocument()
    expect(submitButton).toBeDisabled()

    await user.type(passwordInput, 'Reader123!')
    expect(submitButton).toBeEnabled()
  })

  it('toggles password visibility with accessible button attributes', async () => {
    const user = userEvent.setup()
    renderLoginAt()

    const passwordInput = screen.getByLabelText(/^password/i)
    const toggleButton = screen.getByRole('button', { name: 'Show password' })

    expect(passwordInput).toHaveAttribute('type', 'password')
    expect(toggleButton).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggleButton)

    expect(passwordInput).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('shows loading state and displays error feedback when credentials are invalid', async () => {
    const user = userEvent.setup()
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    let rejectLogin!: (error: Error) => void
    vi.spyOn(authService, 'simulateLogin').mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectLogin = reject
        }),
    )

    renderLoginAt()

    await user.type(screen.getByLabelText(/email address/i), 'alex@booktrail.org')
    await user.type(screen.getByLabelText(/^password/i), 'WrongPass1!')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByRole('button', { name: 'Signing in...' })).toBeDisabled()

    rejectLogin(new Error('Invalid email or password. Please check your details and try again.'))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      'Invalid email or password. Please check your details and try again.',
    )
    expect(useAuthStore.getState().user).toBeNull()
    expect(alertSpy).not.toHaveBeenCalled()
  })

  it('logs in successfully, displays success feedback, and redirects to intended destination', async () => {
    const user = userEvent.setup()
    renderLoginAt({
      pathname: '/login',
      state: { from: { pathname: '/books/BK-001', search: '' } },
    })

    await user.type(screen.getByLabelText(/email address/i), 'alex@booktrail.org')
    await user.type(screen.getByLabelText(/^password/i), 'Reader123!')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('Welcome back, Alex Rivera')
    expect(useAuthStore.getState().user?.email).toBe('alex@booktrail.org')

    await waitFor(() => {
      expect(screen.getByText('Book Details Destination')).toBeInTheDocument()
    })
  })
})
