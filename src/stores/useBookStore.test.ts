import { beforeEach, describe, expect, it } from 'vitest'
import { useBookStore } from './useBookStore.ts'

describe('useBookStore', () => {
  beforeEach(() => {
    useBookStore.getState().resetFilters()
  })

  it('should have empty searchQuery and All selectedGenre as initial state', () => {
    const state = useBookStore.getState()

    expect(state.searchQuery).toBe('')
    expect(state.selectedGenre).toBe('All')
  })

  it('should update searchQuery when setSearchQuery is called', () => {
    useBookStore.getState().setSearchQuery('Atomic')

    expect(useBookStore.getState().searchQuery).toBe('Atomic')
  })

  it('should update selectedGenre when setSelectedGenre is called', () => {
    useBookStore.getState().setSelectedGenre('Fiction')

    expect(useBookStore.getState().selectedGenre).toBe('Fiction')
  })

  it('should restore initial filters when resetFilters is called', () => {
    useBookStore.getState().setSearchQuery('Habit')
    useBookStore.getState().setSelectedGenre('Self-help')

    useBookStore.getState().resetFilters()

    expect(useBookStore.getState().searchQuery).toBe('')
    expect(useBookStore.getState().selectedGenre).toBe('All')
  })
})
