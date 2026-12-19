import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookService from '../services/bookService.ts'
import { useAuthStore } from '../stores/useAuthStore.ts'
import { useBookStore } from '../stores/useBookStore.ts'
import { useLoanStore } from '../stores/useLoanStore.ts'
import { useThemeStore } from '../stores/useThemeStore.ts'
import type { Book } from '../types/book.ts'
import HomePage from './HomePage.tsx'

const mockBooks: Book[] = [
  {
    id: 'BK-001',
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'Self-help',
    description: 'A practical guide to building good habits.',
    publishedYear: 2018,
    totalCopies: 5,
    availableCopies: 3,
    rating: 4.8,
  },
  {
    id: 'BK-002',
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    genre: 'Fiction',
    description: 'A young shepherd travels in search of his personal legend.',
    publishedYear: 1988,
    totalCopies: 4,
    availableCopies: 0,
    rating: 4.6,
  },
  {
    id: 'BK-005',
    title: "Harry Potter and the Philosopher's Stone",
    author: 'J.K. Rowling',
    genre: 'Fantasy',
    description: 'A young boy discovers he is a wizard.',
    publishedYear: 1997,
    totalCopies: 5,
    availableCopies: 1,
    rating: 4.9,
  },
  {
    id: 'BK-016',
    title: 'The Adventures of Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    genre: 'Mystery',
    description: 'Sherlock Holmes solves a collection of mysteries.',
    publishedYear: 1892,
    totalCopies: 4,
    availableCopies: 4,
    rating: 4.7,
  },
]

const renderHomePage = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books" element={<h1>Explore destination</h1>} />
          <Route path="/books/:id" element={<h1>Book details destination</h1>} />
          <Route path="/register" element={<h1>Register destination</h1>} />
          <Route path="/login" element={<h1>Login destination</h1>} />
          <Route path="/loans" element={<h1>My loans destination</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('HomePage', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.getState().clearSession()
    useBookStore.getState().resetFilters()
    useLoanStore.getState().resetLoans()
    useThemeStore.getState().setTheme('light')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    useAuthStore.getState().clearSession()
    useBookStore.getState().resetFilters()
    useLoanStore.getState().resetLoans()
    useThemeStore.getState().setTheme('light')
  })

  it('renders all five homepage sections and featured books from catalog data', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderHomePage()

    expect(
      screen.getByRole('heading', { name: /good books\.\s*great company\./i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'A calmer way to borrow and share.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Featured books' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Three quiet steps from shelf to reading chair.' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Ready to start your next chapter?' }),
    ).toBeInTheDocument()

    const featuredSection = screen.getByRole('region', { name: 'Featured books' })
    expect(
      await within(featuredSection).findByRole('heading', {
        name: "Harry Potter and the Philosopher's Stone",
      }),
    ).toBeInTheDocument()
    expect(
      within(featuredSection).getByRole('heading', { name: 'Atomic Habits' }),
    ).toBeInTheDocument()
    expect(
      within(featuredSection).getByRole('heading', {
        name: 'The Adventures of Sherlock Holmes',
      }),
    ).toBeInTheDocument()
    expect(
      within(featuredSection).queryByRole('heading', { name: 'The Alchemist' }),
    ).not.toBeInTheDocument()
  })

  it('shows loading and error retry states for featured books', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi
      .spyOn(bookService, 'fetchBooks')
      .mockRejectedValueOnce(new Error('Catalog service unavailable'))
      .mockResolvedValueOnce(mockBooks)

    renderHomePage()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Catalog service unavailable')

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
  })

  it('navigates from the Hero primary CTA button to /books', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)
    const user = userEvent.setup()

    renderHomePage()

    await user.click(screen.getByRole('button', { name: 'Explore books →' }))

    expect(screen.getByRole('heading', { name: 'Explore destination' })).toBeInTheDocument()
  })

  it('updates BookListPage genre filter state and resets stale filters when clicking a Hero genre link', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)
    useBookStore.getState().setSearchQuery('stale query')
    useBookStore.getState().setCurrentPage(3)
    const user = userEvent.setup()

    renderHomePage()

    await user.click(screen.getByRole('link', { name: 'Self-help' }))

    expect(screen.getByRole('heading', { name: 'Explore destination' })).toBeInTheDocument()
    expect(useBookStore.getState().selectedGenre).toBe('Self-help')
    expect(useBookStore.getState().searchQuery).toBe('')
    expect(useBookStore.getState().currentPage).toBe(1)
  })

  it('adapts Hero and Community CTA for authenticated members and dark theme', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)
    useThemeStore.getState().setTheme('dark')
    useAuthStore.getState().setSession({
      user: { id: 'USR-1', name: 'Alex Rivera', email: 'alex@booktrail.org', role: 'member' },
      token: 'bt-sim-member-test',
    })
    const user = userEvent.setup()

    renderHomePage()

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(screen.getByRole('heading', { name: 'Your shelf is ready, Alex Rivera.' })).toBeVisible()

    const loansButtons = screen.getAllByRole('button', { name: 'View my loans' })
    expect(loansButtons).toHaveLength(2)

    await user.click(loansButtons[0])
    expect(screen.getByRole('heading', { name: 'My loans destination' })).toBeInTheDocument()
  })
})
