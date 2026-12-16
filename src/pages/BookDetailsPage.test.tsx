import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as bookService from '../services/bookService.ts'
import type { Book } from '../types/book.ts'
import BookDetailsPage from './BookDetailsPage.tsx'

const sampleBook: Book = {
  id: 'BK-001',
  title: 'Atomic Habits',
  author: 'James Clear',
  genre: 'Self-help',
  description: 'A practical guide to building good habits and breaking bad ones.',
  publishedYear: 2018,
  totalCopies: 5,
  availableCopies: 3,
  rating: 4.8,
  isbn: '978-0735211292',
}

const renderBookDetailsAt = (initialPath: string) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/books/:id" element={<BookDetailsPage />} />
          <Route path="/books" element={<p>Books Catalog</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('BookDetailsPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should display loading state while book details are being fetched', () => {
    vi.spyOn(bookService, 'getBookById').mockImplementation(() => new Promise(() => {}))

    renderBookDetailsAt('/books/BK-001')

    expect(screen.getByRole('status')).toHaveTextContent('Loading book details...')
    expect(screen.getByRole('link', { name: '← Back to books' })).toHaveAttribute('href', '/books')
  })

  it('should display book details when the book is successfully retrieved', async () => {
    const getBookSpy = vi.spyOn(bookService, 'getBookById').mockResolvedValue(sampleBook)

    renderBookDetailsAt('/books/BK-001')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(getBookSpy).toHaveBeenCalledWith('BK-001', expect.any(AbortSignal))
    expect(screen.getByText('James Clear', { selector: 'p' })).toBeInTheDocument()
    expect(screen.getByText(sampleBook.description)).toBeInTheDocument()
    expect(screen.getByText('● Available')).toBeInTheDocument()
    expect(screen.getByText('2018')).toBeInTheDocument()
    expect(screen.getByText('4.8 / 5')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('978-0735211292')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '← Back to books' })).toHaveAttribute('href', '/books')
  })

  it('should omit ISBN row when book has no ISBN and show On loan when unavailable', async () => {
    const { isbn: _ignoredIsbn, ...bookWithoutIsbn } = sampleBook
    void _ignoredIsbn
    vi.spyOn(bookService, 'getBookById').mockResolvedValue({
      ...bookWithoutIsbn,
      availableCopies: 0,
    })

    renderBookDetailsAt('/books/BK-002')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByText('● On loan')).toBeInTheDocument()
    expect(screen.queryByText('ISBN')).not.toBeInTheDocument()
  })

  it('should display error state and retry when Try again is clicked', async () => {
    const user = userEvent.setup()
    const getBookSpy = vi
      .spyOn(bookService, 'getBookById')
      .mockRejectedValueOnce(new Error('Failed to load books (500)'))
      .mockResolvedValueOnce(sampleBook)

    renderBookDetailsAt('/books/BK-001')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Failed to load books (500)')

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(getBookSpy).toHaveBeenCalledTimes(2)
    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
  })

  it('should display not-found state when the book ID does not exist', async () => {
    vi.spyOn(bookService, 'getBookById').mockResolvedValue(null)

    renderBookDetailsAt('/books/UNKNOWN-ID')

    expect(await screen.findByRole('heading', { name: 'Book not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse catalog' })).toHaveAttribute('href', '/books')
  })

  it('should display not-found state without fetching when route parameter is blank', () => {
    const getBookSpy = vi.spyOn(bookService, 'getBookById')

    renderBookDetailsAt('/books/%20%20')

    expect(screen.getByRole('heading', { name: 'Book not found' })).toBeInTheDocument()
    expect(getBookSpy).not.toHaveBeenCalled()
  })
})
