import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, within } from '@testing-library/react'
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

  it('renders all 5 homepage sections and 3 featured books from catalog data', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderHomePage()

    expect(
      screen.getByRole('heading', { name: /good books\.\s*great company\./i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Browse by genre' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'On the shelf' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How borrowing works' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Join the library.' })).toBeInTheDocument()

    const featuredSection = screen.getByRole('region', { name: 'On the shelf' })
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

  it('submits Hero SearchBox query into useBookStore and navigates to /books', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)
    useBookStore.getState().setSelectedGenre('Fantasy')
    useBookStore.getState().setCurrentPage(3)
    const user = userEvent.setup()

    renderHomePage()

    await user.type(screen.getByLabelText('Search books by title, author, or ISBN'), 'James Clear')
    await user.click(screen.getByRole('button', { name: 'Find a book' }))

    expect(screen.getByRole('heading', { name: 'Explore destination' })).toBeInTheDocument()
    expect(useBookStore.getState().searchQuery).toBe('James Clear')
    expect(useBookStore.getState().selectedGenre).toBe('All')
    expect(useBookStore.getState().currentPage).toBe(1)
  })

  it('updates BookListPage genre filter state from Hero genre links and Browse by genre cards', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)
    useBookStore.getState().setSearchQuery('stale query')
    useBookStore.getState().setCurrentPage(2)
    const user = userEvent.setup()

    const firstRender = renderHomePage()

    const hero = screen.getByRole('region', {
      name: /good books\.\s*great company\./i,
    })
    await user.click(within(hero).getByRole('link', { name: 'Self-help' }))

    expect(screen.getByRole('heading', { name: 'Explore destination' })).toBeInTheDocument()
    expect(useBookStore.getState().selectedGenre).toBe('Self-help')
    expect(useBookStore.getState().searchQuery).toBe('')
    expect(useBookStore.getState().currentPage).toBe(1)
    firstRender.unmount()

    renderHomePage()
    const browseSection = screen.getByRole('region', { name: 'Browse by genre' })
    await user.click(within(browseSection).getByRole('link', { name: /History/i }))

    expect(screen.getByRole('heading', { name: 'Explore destination' })).toBeInTheDocument()
    expect(useBookStore.getState().selectedGenre).toBe('History')
  })

  it('adapts Membership CTA for guests vs authenticated members and dark theme', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)
    const user = userEvent.setup()

    const guestRender = renderHomePage()
    await user.click(screen.getByRole('button', { name: 'Become a member' }))
    expect(screen.getByRole('heading', { name: 'Register destination' })).toBeInTheDocument()
    guestRender.unmount()

    useThemeStore.getState().setTheme('dark')
    useAuthStore.getState().setSession({
      user: { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
      token: 'bt-sim-member-test',
    })

    renderHomePage()

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(screen.getByRole('heading', { name: 'Pick up where you left off.' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'View my loans' }))
    expect(screen.getByRole('heading', { name: 'My loans destination' })).toBeInTheDocument()
  })

  it('switches hero illustration asset between light and dark themes', () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)
    renderHomePage()

    expect(screen.getAllByAltText(/three featured books with a librarian note/i)).toHaveLength(2)

    const lightImage = screen.getByRole('img', {
      name: /three featured books with a librarian note/i,
    })
    const lightSrc = lightImage.getAttribute('src')
    expect(lightSrc).toContain('carousel-image-1.svg')

    act(() => {
      useThemeStore.getState().setTheme('dark')
    })

    const darkImage = screen.getByRole('img', {
      name: /three featured books with a librarian note/i,
    })
    const darkSrc = darkImage.getAttribute('src')
    expect(darkSrc).toContain('carousel-image-1-dark.svg')
    expect(darkSrc).not.toBe(lightSrc)
    expect(lightImage).toHaveAttribute('hidden')
  })
})
