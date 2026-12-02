import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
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
    id: 'BK-003',
    title: 'Deep Work',
    author: 'Cal Newport',
    genre: 'Self-help',
    description: 'Rules for focused success in a distracted world.',
    publishedYear: 2016,
    totalCopies: 3,
    availableCopies: 2,
    rating: 4.5,
  },
]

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
  })

  it('should display loading state while books are being fetched', () => {
    vi.spyOn(bookService, 'fetchBooks').mockImplementation(() => new Promise(() => {}))

    renderBookListPage()

    expect(screen.getByText('Loading books...')).toBeInTheDocument()
  })

  it('should display error message when loading books fails', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockRejectedValue(new Error('Failed to load books (500)'))

    renderBookListPage()

    expect(await screen.findByText('Failed to load books (500)')).toBeInTheDocument()
  })

  it('should display all books when data loads successfully', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()

    expect(await screen.findByText('Showing 3 of 3 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()
  })

  it('should filter books when a search query is entered', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()
    await screen.findByText('Showing 3 of 3 books')

    await user.type(screen.getByLabelText('Search books by title or author'), 'Paulo')

    expect(screen.getByText('Showing 1 of 3 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Atomic Habits' })).not.toBeInTheDocument()
  })

  it('should filter books when a genre is selected', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()
    await screen.findByText('Showing 3 of 3 books')

    await user.selectOptions(screen.getByLabelText('Filter by genre'), 'Self-help')

    expect(screen.getByText('Showing 2 of 3 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'The Alchemist' })).not.toBeInTheDocument()
  })

  it('should combine search query and genre filter', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()
    await screen.findByText('Showing 3 of 3 books')

    await user.selectOptions(screen.getByLabelText('Filter by genre'), 'Self-help')
    await user.type(screen.getByLabelText('Search books by title or author'), 'Deep')

    expect(screen.getByText('Showing 1 of 3 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()
  })

  it('should display an empty state and restore books when Reset filters is clicked', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(mockBooks)

    renderBookListPage()
    await screen.findByText('Showing 3 of 3 books')

    await user.type(screen.getByLabelText('Search books by title or author'), 'Nonexistent')

    expect(screen.getByText('No books match your filters.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset filters' }))

    expect(screen.getByText('Showing 3 of 3 books')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
  })
})
