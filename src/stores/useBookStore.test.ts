import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useBookFilterState, useBookStore } from './useBookStore.ts'
import { useThemeStore } from './useThemeStore.ts'

describe('useBookStore', () => {
  beforeEach(() => {
    useBookStore.getState().resetFilters()
  })

  it('should have empty searchQuery and All selectedGenre as initial state', () => {
    const state = useBookStore.getState()

    expect(state.searchQuery).toBe('')
    expect(state.selectedGenre).toBe('All')
    expect(state.availability).toBe('all')
    expect(state.sortBy).toBe('recommended')
    expect(state.currentPage).toBe(1)
    expect(state.pageSize).toBe(6)
  })

  it('should update searchQuery when setSearchQuery is called and reset currentPage', () => {
    useBookStore.getState().setCurrentPage(3)
    useBookStore.getState().setSearchQuery('Atomic')

    expect(useBookStore.getState().searchQuery).toBe('Atomic')
    expect(useBookStore.getState().currentPage).toBe(1)
  })

  it('should update selectedGenre when setSelectedGenre is called and reset currentPage', () => {
    useBookStore.getState().setCurrentPage(4)
    useBookStore.getState().setSelectedGenre('Fiction')

    expect(useBookStore.getState().selectedGenre).toBe('Fiction')
    expect(useBookStore.getState().currentPage).toBe(1)
  })

  it('should update availability and reset currentPage', () => {
    useBookStore.getState().setCurrentPage(2)
    useBookStore.getState().setAvailability('available')

    expect(useBookStore.getState().availability).toBe('available')
    expect(useBookStore.getState().currentPage).toBe(1)
  })

  it('should update sortBy and reset currentPage', () => {
    useBookStore.getState().setCurrentPage(5)
    useBookStore.getState().setSortBy('rating-desc')

    expect(useBookStore.getState().sortBy).toBe('rating-desc')
    expect(useBookStore.getState().currentPage).toBe(1)
  })

  it('should clamp setCurrentPage to at least 1 and floor decimals', () => {
    useBookStore.getState().setCurrentPage(0)
    expect(useBookStore.getState().currentPage).toBe(1)

    useBookStore.getState().setCurrentPage(-4)
    expect(useBookStore.getState().currentPage).toBe(1)

    useBookStore.getState().setCurrentPage(3.9)
    expect(useBookStore.getState().currentPage).toBe(3)

    useBookStore.getState().setCurrentPage(Number.NaN)
    expect(useBookStore.getState().currentPage).toBe(1)
  })

  it('should restore initial filters when resetFilters is called', () => {
    useBookStore.getState().setSearchQuery('Habit')
    useBookStore.getState().setSelectedGenre('Self-help')
    useBookStore.getState().setAvailability('on-loan')
    useBookStore.getState().setSortBy('newest')
    useBookStore.getState().setCurrentPage(3)

    useBookStore.getState().resetFilters()

    const state = useBookStore.getState()
    expect(state.searchQuery).toBe('')
    expect(state.selectedGenre).toBe('All')
    expect(state.availability).toBe('all')
    expect(state.sortBy).toBe('recommended')
    expect(state.currentPage).toBe(1)
  })

  it('useBookFilterState returns shallow-selected filter state and actions', () => {
    const { result } = renderHook(() => useBookFilterState())

    expect(result.current.searchQuery).toBe('')
    expect(result.current.selectedGenre).toBe('All')
    expect(result.current.pageSize).toBe(6)

    act(() => {
      result.current.setSearchQuery('Dune')
    })

    expect(result.current.searchQuery).toBe('Dune')
    expect(result.current.currentPage).toBe(1)
  })
})

describe('useThemeStore', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
    useThemeStore.setState({ theme: 'light' })
  })

  it('sets theme, syncs data-theme attribute, and persists to localStorage', () => {
    useThemeStore.getState().setTheme('dark')

    expect(useThemeStore.getState().theme).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(localStorage.getItem('booktrail-theme')).toBe('dark')
  })

  it('toggles between light and dark themes', () => {
    useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState().theme).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(localStorage.getItem('booktrail-theme')).toBe('dark')

    useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState().theme).toBe('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    expect(localStorage.getItem('booktrail-theme')).toBe('light')
  })

  it('initializes from persisted localStorage value on module load', async () => {
    localStorage.setItem('booktrail-theme', 'dark')
    vi.resetModules()

    const { useThemeStore: freshStore } = await import('./useThemeStore.ts')

    expect(freshStore.getState().theme).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('falls back to light theme when localStorage access throws', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage disabled')
    })
    vi.resetModules()

    const { useThemeStore: freshStore } = await import('./useThemeStore.ts')

    expect(freshStore.getState().theme).toBe('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')

    vi.restoreAllMocks()
  })
})
