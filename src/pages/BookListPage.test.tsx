import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookService from '../services/bookService.ts'
import { useBookStore } from '../stores/useBookStore.ts'
import type { Book } from '../types/book.ts'
import BookListPage from './BookListPage.tsx'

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
    isbn: '978-0735211292',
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
    isbn: '978-0062315007',
  },
  {
    id: 'BK-003',
    title: 'Deep Work',
    author: 'Cal Newport',
    genre: 'Self-help',
    description: 'Rules for focused success in a distracted world.',
    publishedYear: 2016,
    totalCopies: 3,
    availableCopies: 2,
    rating: 4.5,
    isbn: '978-1455586691',
  },
]

const paginatedMockBooks: Book[] = Array.from({ length: 8 }, (_, index) => ({
  id: `BK-${String(index + 1).padStart(3, '0')}`,
  title: `Book Catalog Entry ${index + 1}`,
  author: `Author ${index + 1}`,
  genre: index < 7 ? 'Fiction' : 'Self-help',
  description: `Catalog description ${index + 1}`,
  publishedYear: 2010 + index,
  totalCopies: 4,
  availableCopies: 2,
  rating: 4.2,
  isbn: `978-000000000${index + 1}`,
}))

const renderBookListPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('BookListPage', () => {
  beforeEach(() => {
    useBookStore.getState().resetFilters()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    useBookStore.getState().resetFilters()
  })

  it('should display loading state while books are being fetched', () => {
    vi.spyOn(bookService, 'fetchBooks').mockImplementation(() => new Promise(() => {}))

    renderBookListPage()

    expect(screen.getByRole('status')).toHaveTextContent('Loading books...')
  })

  it('should display error message and retry loading books when Try again is clicked', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi
      .spyOn(bookService, 'fetchBooks')
      .mockRejectedValueOnce(new Error('Failed to load books (500)'))
      .mockResolvedValueOnce(mockBooks)

    renderBookListPage()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Failed to load books (500)')

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(await screen.findByText('Showing 1–3 of 3 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
  })

  it('should display catalog header, range summary, books, and availability badges when loaded', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()

    expect(screen.getByText('THE BOOKTRAIL COLLECTION')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Find your next great read.' })).toBeInTheDocument()
    expect(await screen.findByText('Showing 1–3 of 3 books')).toBeInTheDocument()
    expect(screen.queryByText('A whole world on every shelf.')).not.toBeInTheDocument()

    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()
    expect(screen.getAllByText('● Available')).toHaveLength(2)
    expect(screen.getAllByText('● On loan')).toHaveLength(1)
  })

  it('should filter books by title, author, or ISBN and support search form submission and clearing', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()
    await screen.findByText('Showing 1–3 of 3 books')

    const searchInput = screen.getByLabelText('Search books by title or author')
    const searchButton = screen.getByRole('button', { name: 'Search' })

    await user.type(searchInput, 'Paulo')
    expect(screen.getByText('Showing 1–1 of 1 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Atomic Habits' })).not.toBeInTheDocument()

    await user.click(searchButton)
    expect(screen.getByText('Showing 1–1 of 1 books')).toBeInTheDocument()

    await user.clear(searchInput)
    await user.type(searchInput, '978-1455586691')
    await user.click(searchButton)
    expect(screen.getByText('Showing 1–1 of 1 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()

    await user.clear(searchInput)
    await user.click(searchButton)
    expect(screen.getByText('Showing 1–3 of 3 books')).toBeInTheDocument()
  })

  it('should keep genre select and quick-filter chips synchronized when filtering', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()
    await screen.findByText('Showing 1–3 of 3 books')

    const genreSelect = screen.getByLabelText('Filter by genre')
    const allChip = screen.getByRole('button', { name: 'All books' })
    const selfHelpChip = screen.getByRole('button', { name: 'Self-help' })
    const fictionChip = screen.getByRole('button', { name: 'Fiction' })

    expect(allChip).toHaveAttribute('aria-pressed', 'true')

    await user.selectOptions(genreSelect, 'Self-help')
    expect(selfHelpChip).toHaveAttribute('aria-pressed', 'true')
    expect(allChip).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('Showing 1–2 of 2 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'The Alchemist' })).not.toBeInTheDocument()

    await user.click(fictionChip)
    expect(genreSelect).toHaveValue('Fiction')
    expect(fictionChip).toHaveAttribute('aria-pressed', 'true')
    expect(selfHelpChip).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('Showing 1–1 of 1 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()

    await user.click(allChip)
    expect(genreSelect).toHaveValue('All')
    expect(allChip).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Showing 1–3 of 3 books')).toBeInTheDocument()
  })

  it('should filter books by availability status', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()
    await screen.findByText('Showing 1–3 of 3 books')

    const availabilitySelect = screen.getByLabelText('Filter by availability')

    await user.selectOptions(availabilitySelect, 'available')
    expect(screen.getByText('Showing 1–2 of 2 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'The Alchemist' })).not.toBeInTheDocument()

    await user.selectOptions(availabilitySelect, 'on-loan')
    expect(screen.getByText('Showing 1–1 of 1 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Atomic Habits' })).not.toBeInTheDocument()

    await user.selectOptions(availabilitySelect, 'all')
    expect(screen.getByText('Showing 1–3 of 3 books')).toBeInTheDocument()
  })

  it('should sort books deterministically across sort options', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()
    await screen.findByText('Showing 1–3 of 3 books')

    const getRenderedTitles = () =>
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)

    expect(getRenderedTitles()).toEqual(['Atomic Habits', 'The Alchemist', 'Deep Work'])

    const sortSelect = screen.getByLabelText('Sort books')

    await user.selectOptions(sortSelect, 'title-asc')
    expect(getRenderedTitles()).toEqual(['Atomic Habits', 'Deep Work', 'The Alchemist'])

    await user.selectOptions(sortSelect, 'rating-desc')
    expect(getRenderedTitles()).toEqual(['Atomic Habits', 'The Alchemist', 'Deep Work'])

    await user.selectOptions(sortSelect, 'newest')
    expect(getRenderedTitles()).toEqual(['Atomic Habits', 'Deep Work', 'The Alchemist'])
  })

  it('should paginate 6 books per page and reset to page 1 when filters change', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(paginatedMockBooks)

    renderBookListPage()

    expect(await screen.findByText('Showing 1–6 of 8 books')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { name: 'Book Catalog Entry 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Book Catalog Entry 7' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next →' }))

    expect(screen.getByText('Showing 7–8 of 8 books')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { name: 'Book Catalog Entry 7' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Book Catalog Entry 8' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Book Catalog Entry 1' })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Filter by genre'), 'Fiction')

    expect(screen.getByText('Showing 1–6 of 7 books')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { name: 'Book Catalog Entry 1' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '2' }))
    expect(screen.getByText('Showing 7–7 of 7 books')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { name: 'Book Catalog Entry 7' })).toBeInTheDocument()
  })

  it('should display empty state and restore all books when Reset filters is clicked', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()
    await screen.findByText('Showing 1–3 of 3 books')

    await user.type(screen.getByLabelText('Search books by title or author'), 'Nonexistent')

    expect(screen.getByText('Showing 0 of 3 books')).toBeInTheDocument()
    expect(screen.getByText('No books match your filters.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset filters' }))

    expect(screen.getByText('Showing 1–3 of 3 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()
  })

  it('should scroll to top of books section when changing page and skip scrolling on active page click', async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(paginatedMockBooks)

    renderBookListPage()
    await screen.findByText('Showing 1–6 of 8 books')

    const section = document.getElementById('book-collection-section')
    expect(section).not.toBeNull()
    section!.scrollIntoView = scrollIntoView

    await user.click(screen.getByRole('button', { name: 'Next →' }))
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })

    scrollIntoView.mockClear()
    await user.click(screen.getByRole('button', { name: '2' }))
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('should focus the search input and preserve unrelated location state keys', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)
    let capturedState: unknown

    const StateProbe = () => {
      capturedState = useLocation().state
      return null
    }

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter
          initialEntries={[{ pathname: '/books', state: { focusSearch: true, from: '/about' } }]}
        >
          <StateProbe />
          <BookListPage />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(screen.getByLabelText('Search books by title or author')).toHaveFocus()
    expect(capturedState).toEqual({ from: '/about' })
  })
})
