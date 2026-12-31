import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookService from '../services/bookService.ts'
import { useBookStore } from '../stores/useBookStore.ts'
import { useLoanStore } from '../stores/useLoanStore.ts'
import type { Book } from '../types/book.ts'
import { useBookCatalog } from './useBookCatalog.ts'

const mockBooks: Book[] = Array.from({ length: 8 }, (_, index) => ({
  id: `BK-${String(index + 1).padStart(3, '0')}`,
  title: ['Zebra', 'Alpha', 'Mango', 'Delta', 'Echo', 'Foxtrot', 'Gamma', 'Horizon'][index],
  author: `Author ${index + 1}`,
  genre: index % 2 === 0 ? 'Fiction' : 'Science',
  description: `Description ${index + 1}`,
  publishedYear: 2010 + index,
  totalCopies: 4,
  availableCopies: index === 1 ? 0 : 2,
  rating: Number((4.1 + index * 0.1).toFixed(1)),
  isbn: `978-100000000${index}`,
}))

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('useBookCatalog', () => {
  beforeEach(() => {
    useBookStore.getState().resetFilters()
    useLoanStore.getState().resetLoans()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    useLoanStore.getState().resetLoans()
  })

  it('returns loading state initially and then paginated catalog data', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    const { result } = renderHook(() => useBookCatalog(), {
      wrapper: createWrapper(),
    })

    expect(result.current.isLoading).toBe(true)
    expect(result.current.isEmpty).toBe(false)

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.totalCatalogCount).toBe(8)
    expect(result.current.totalFilteredCount).toBe(8)
    expect(result.current.genres).toEqual(['All', 'Fiction', 'Science'])
    expect(result.current.items).toHaveLength(6)
    expect(result.current.currentPage).toBe(1)
    expect(result.current.totalPages).toBe(2)
    expect(result.current.startIndex).toBe(1)
    expect(result.current.endIndex).toBe(6)
    expect(result.current.paginationTokens).toEqual([1, 2])
    expect(result.current.isEmpty).toBe(false)
  })

  it('exposes errorMessage when fetching books fails', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockRejectedValue(new Error('Network failure'))

    const { result } = renderHook(() => useBookCatalog(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.errorMessage).toBe('Network failure')
    expect(result.current.isEmpty).toBe(false)
  })

  it('uses fallback errorMessage when rejection is not an Error instance', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockRejectedValue('boom')

    const { result } = renderHook(() => useBookCatalog(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.errorMessage).toBe('Unable to load books.')
  })

  it('filters, sorts, paginates, handles empty state, and resets filters', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    const { result } = renderHook(() => useBookCatalog(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => {
      result.current.setCurrentPage(2)
    })
    expect(result.current.currentPage).toBe(2)
    expect(result.current.items).toHaveLength(2)
    expect(result.current.startIndex).toBe(7)
    expect(result.current.endIndex).toBe(8)

    act(() => {
      result.current.setSortBy('title-asc')
    })
    expect(result.current.currentPage).toBe(1)
    expect(result.current.items[0].title).toBe('Alpha')

    act(() => {
      result.current.setAvailability('on-loan')
    })
    expect(result.current.totalFilteredCount).toBe(1)
    expect(result.current.items.map((b) => b.id)).toEqual(['BK-002'])

    act(() => {
      result.current.setSearchQuery('no-matching-book')
    })
    expect(result.current.isEmpty).toBe(true)
    expect(result.current.totalFilteredCount).toBe(0)
    expect(result.current.startIndex).toBe(0)
    expect(result.current.endIndex).toBe(0)

    act(() => {
      result.current.resetFilters()
    })
    expect(result.current.isEmpty).toBe(false)
    expect(result.current.totalFilteredCount).toBe(8)
    expect(result.current.sortBy).toBe('recommended')
    expect(result.current.availability).toBe('all')
    expect(result.current.selectedGenre).toBe('All')
    expect(result.current.searchQuery).toBe('')
  })

  it('supports refetching catalog data', async () => {
    const fetchSpy = vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    const { result } = renderHook(() => useBookCatalog(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(fetchSpy).toHaveBeenCalledTimes(1)

    await act(async () => {
      await result.current.refetch()
    })

    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })

  it('computes effective available copies from active loans for display and filtering', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue([
      { ...mockBooks[0], id: 'BK-001', totalCopies: 2, availableCopies: 1 },
      { ...mockBooks[1], id: 'BK-002', totalCopies: 2, availableCopies: 2 },
    ])

    useLoanStore.setState({
      loans: [
        {
          id: 'LN-1',
          bookId: 'BK-001',
          userId: 'USR-1',
          bookTitle: 'Zebra',
          bookAuthor: 'Author 1',
          bookGenre: 'Fiction',
          borrowedAt: '2026-11-10T12:00:00.000Z',
          dueDate: '2026-11-24T12:00:00.000Z',
          status: 'active',
        },
      ],
    })

    const { result } = renderHook(() => useBookCatalog(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.items.find((b) => b.id === 'BK-001')?.availableCopies).toBe(0)
    expect(result.current.items.find((b) => b.id === 'BK-002')?.availableCopies).toBe(2)

    act(() => {
      result.current.setAvailability('on-loan')
    })

    expect(result.current.items.map((b) => b.id)).toEqual(['BK-001'])
  })

  it('falls back to All when the selected genre no longer exists in the catalog', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)
    useBookStore.getState().setSelectedGenre('Deleted Genre')

    const { result } = renderHook(() => useBookCatalog(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.selectedGenre).toBe('All')
    expect(result.current.totalFilteredCount).toBe(8)
    expect(result.current.items).toHaveLength(6)
  })
})
