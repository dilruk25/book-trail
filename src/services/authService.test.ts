import { beforeEach, describe, expect, it } from 'vitest'
import {
  MIN_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  resetSimulatedAuthAccounts,
  resolvePostAuthDestination,
  simulateLogin,
  simulateRegister,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validateLoginForm,
  validatePassword,
  validateRegisterForm,
} from './authService.ts'

describe('authService', () => {
  beforeEach(() => {
    resetSimulatedAuthAccounts()
  })

  it('validates full name, email format, password length, and password confirmation', () => {
    expect(validateFullName('   ')).toBe('Full name is required.')
    expect(validateFullName('A')).toBe(`Full name must be at least ${MIN_NAME_LENGTH} characters.`)
    expect(validateFullName('Alex Rivera')).toBeUndefined()

    expect(validateEmail('')).toBe('Email address is required.')
    expect(validateEmail('not-an-email')).toBe('Enter a valid email address.')
    expect(validateEmail('alex@booktrail.org')).toBeUndefined()

    expect(validatePassword('')).toBe('Password is required.')
    expect(validatePassword('        ', { enforceMinLength: true })).toBe('Password is required.')
    expect(validatePassword('   ', { enforceMinLength: false })).toBe('Password is required.')
    expect(validatePassword('short', { enforceMinLength: true })).toBe(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    )
    expect(validatePassword('short', { enforceMinLength: false })).toBeUndefined()
    expect(validatePassword('Reader123!', { enforceMinLength: true })).toBeUndefined()

    expect(validateConfirmPassword('Reader123!', '')).toBe('Please confirm your password.')
    expect(validateConfirmPassword('Reader123!', 'Mismatch1!')).toBe('Passwords do not match.')
    expect(validateConfirmPassword('Reader123!', 'Reader123!')).toBeUndefined()
  })

  it('validates Login and Register forms holistically', () => {
    expect(validateLoginForm({ email: 'bad', password: '' })).toEqual({
      isValid: false,
      errors: {
        email: 'Enter a valid email address.',
        password: 'Password is required.',
      },
    })

    expect(validateLoginForm({ email: 'alex@booktrail.org', password: 'Reader123!' })).toEqual({
      isValid: true,
      errors: {},
    })

    expect(
      validateRegisterForm({
        name: 'A',
        email: 'bad',
        password: '123',
        confirmPassword: '456',
      }),
    ).toEqual({
      isValid: false,
      errors: {
        name: `Full name must be at least ${MIN_NAME_LENGTH} characters.`,
        email: 'Enter a valid email address.',
        password: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
        confirmPassword: 'Passwords do not match.',
      },
    })
  })

  it('resolves safe role-aware post-authentication redirect paths', () => {
    expect(resolvePostAuthDestination(undefined, 'member')).toBe('/')
    expect(resolvePostAuthDestination(undefined, 'admin')).toBe('/admin/dashboard')
    expect(
      resolvePostAuthDestination({ pathname: '/books/BK-001', search: '?tab=info' }, 'member'),
    ).toBe('/books/BK-001?tab=info')
    expect(resolvePostAuthDestination({ pathname: '/admin/dashboard' }, 'member')).toBe('/')
    expect(resolvePostAuthDestination({ pathname: '/admin-help' }, 'member')).toBe('/admin-help')
    expect(resolvePostAuthDestination({ pathname: '/admin/dashboard' }, 'admin')).toBe(
      '/admin/dashboard',
    )
    expect(resolvePostAuthDestination('https://evil.example', 'member')).toBe('/')
    expect(resolvePostAuthDestination('//evil.example', 'member')).toBe('/')
    expect(resolvePostAuthDestination({ pathname: '/login' }, 'member')).toBe('/')
  })

  it('simulates member and admin login and rejects invalid credentials', async () => {
    const memberSession = await simulateLogin({
      email: 'ALEX@booktrail.org',
      password: 'Reader123!',
    })
    expect(memberSession.user).toEqual({
      id: 'USR-1',
      name: 'Alex Rivera',
      email: 'alex@booktrail.org',
      role: 'member',
    })
    expect(memberSession.token).toMatch(/^bt-sim-member-/)

    const adminSession = await simulateLogin({
      email: 'librarian@booktrail.org',
      password: 'Admin123!',
    })
    expect(adminSession.user.role).toBe('admin')
    expect(adminSession.token).toMatch(/^bt-sim-admin-/)

    await expect(
      simulateLogin({ email: 'alex@booktrail.org', password: 'WrongPassword!' }),
    ).rejects.toThrow('Invalid email or password. Please check your details and try again.')
  })

  it('simulates member registration, allows subsequent sign in, and rejects duplicate emails', async () => {
    const registered = await simulateRegister({
      name: '  Taylor Brooks  ',
      email: 'Taylor@BookTrail.org',
      password: 'StrongPassword1!',
      confirmPassword: 'StrongPassword1!',
    })

    expect(registered.user).toEqual({
      id: 'USR-2',
      name: 'Taylor Brooks',
      email: 'taylor@booktrail.org',
      role: 'member',
    })
    expect(registered.token).toMatch(/^bt-sim-member-/)

    const signedIn = await simulateLogin({
      email: 'taylor@booktrail.org',
      password: 'StrongPassword1!',
    })
    expect(signedIn.user.id).toBe('USR-2')

    await expect(
      simulateRegister({
        name: 'Duplicate User',
        email: 'alex@booktrail.org',
        password: 'StrongPassword1!',
        confirmPassword: 'StrongPassword1!',
      }),
    ).rejects.toThrow('An account with this email already exists.')
  })
})
