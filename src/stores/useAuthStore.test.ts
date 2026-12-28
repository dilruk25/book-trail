import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetSimulatedAuthAccounts } from '../services/authService.ts'
import * as memberService from '../services/memberService.ts'
import { fetchMembers, resetSimulatedMemberState } from '../services/memberService.ts'
import { useAuthState, useAuthStore } from './useAuthStore.ts'
import { useBookStore } from './useBookStore.ts'
import { useThemeStore } from './useThemeStore.ts'

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear()
    resetSimulatedAuthAccounts()
    resetSimulatedMemberState()
    useAuthStore.getState().clearSession()
    useBookStore.getState().resetFilters()
    useThemeStore.getState().setTheme('light')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    resetSimulatedAuthAccounts()
    resetSimulatedMemberState()
    useAuthStore.getState().clearSession()
    useBookStore.getState().resetFilters()
    useThemeStore.getState().setTheme('light')
  })

  it('starts unauthenticated and supports setSession and clearSession', () => {
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().token).toBeNull()

    useAuthStore.getState().setSession({
      user: { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
      token: 'bt-sim-member-test',
    })

    expect(useAuthStore.getState().user?.email).toBe('dilruk@gmail.com')
    expect(useAuthStore.getState().token).toBe('bt-sim-member-test')

    useAuthStore.getState().clearSession()

    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().token).toBeNull()
  })

  it('authenticates via login, stores error on failure, and exposes shallow state via useAuthState', async () => {
    const { result } = renderHook(() => useAuthState())

    expect(result.current.isAuthenticated).toBe(false)

    await act(async () => {
      await result.current.login({
        email: 'dilruk@gmail.com',
        password: 'Reader123!',
      })
    })

    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user?.role).toBe('member')
    expect(result.current.authError).toBeNull()

    await act(async () => {
      await expect(
        result.current.login({
          email: 'dilruk@gmail.com',
          password: 'WrongPassword!',
        }),
      ).rejects.toThrow('Invalid email or password')
    })

    expect(useAuthStore.getState().authError).toContain('Invalid email or password')
  })

  it('registers a new member and clears only auth state on clearSession without resetting theme or filters', async () => {
    useThemeStore.getState().setTheme('dark')
    useBookStore.getState().setSearchQuery('Habits')

    await useAuthStore.getState().register({
      name: 'Samira Chen',
      email: 'samira@booktrail.org',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    })

    expect(useAuthStore.getState().user?.name).toBe('Samira Chen')
    expect(useAuthStore.getState().user?.role).toBe('member')
    expect(useAuthStore.getState().token).toBeTruthy()

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response)
    const members = await fetchMembers()
    expect(members[0]).toMatchObject({
      name: 'Samira Chen',
      email: 'samira@booktrail.org',
      loginCount: 1,
    })

    useAuthStore.getState().clearSession()

    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().token).toBeNull()
    expect(useAuthStore.getState().authError).toBeNull()
    expect(useThemeStore.getState().theme).toBe('dark')
    expect(useBookStore.getState().searchQuery).toBe('Habits')
  })

  it('ignores an in-flight login response after clearSession is called', async () => {
    const recordLoginSpy = vi.spyOn(memberService, 'recordMemberLogin')

    const pendingLogin = useAuthStore.getState().login({
      email: 'dilruk@gmail.com',
      password: 'Reader123!',
    })
    useAuthStore.getState().clearSession()

    await pendingLogin

    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().token).toBeNull()
    expect(recordLoginSpy).not.toHaveBeenCalled()
  })
})
