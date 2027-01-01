import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, MemoryRouter, Route, RouterProvider, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookService from '../services/bookService.ts'
import { useAuthStore } from '../stores/useAuthStore.ts'
import { useLoanStore } from '../stores/useLoanStore.ts'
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

const catalogBooks: Book[] = [
  sampleBook,
  {
    id: 'BK-002',
    title: 'Deep Work',
    author: 'Cal Newport',
    genre: 'Self-help',
    description: 'Rules for focused success in a distracted world.',
    publishedYear: 2016,
    totalCopies: 4,
    availableCopies: 2,
    rating: 4.7,
  },
  {
    id: 'BK-003',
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
    id: 'BK-004',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    genre: 'Finance',
    description: 'Explores how human behaviour influences financial decisions.',
    publishedYear: 2020,
    totalCopies: 3,
    availableCopies: 2,
    rating: 4.7,
  },
]

const signInMember = () => {
  useAuthStore.getState().setSession({
    user: { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
    token: 'simulated-token-123',
  })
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
          <Route path="/login" element={<p>Login Route</p>} />
          <Route path="/register" element={<p>Register Route</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('BookDetailsPage', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession()
    useLoanStore.getState().resetLoans()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    useAuthStore.getState().clearSession()
    useLoanStore.getState().resetLoans()
  })

  it('should display loading state while book details are being fetched', () => {
    vi.spyOn(bookService, 'fetchBooks').mockImplementation(() => new Promise(() => {}))

    renderBookDetailsAt('/books/BK-001')

    expect(screen.getByRole('status')).toHaveTextContent('Finding your next read…')
  })

  it('should display book details, breadcrumb, edition metadata, and related books when retrieved', async () => {
    const fetchBooksSpy = vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(catalogBooks)

    renderBookDetailsAt('/books/BK-001')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(fetchBooksSpy).toHaveBeenCalledTimes(1)
    expect(fetchBooksSpy).toHaveBeenCalledWith(expect.any(AbortSignal))

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Explore books' })).toHaveAttribute(
      'href',
      '/books',
    )
    expect(within(breadcrumb).getByText('Atomic Habits')).toHaveAttribute('aria-current', 'page')

    expect(screen.getByText('by James Clear')).toBeInTheDocument()
    expect(screen.getByText(sampleBook.description)).toBeInTheDocument()
    expect(screen.getByText('3 of 5 copies ready for their next reader')).toBeInTheDocument()
    expect(screen.getByText('978-0735211292')).toBeInTheDocument()
    expect(screen.getByText('2018')).toBeInTheDocument()
    expect(screen.getByText('4.8 / 5')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to explore' })).toHaveAttribute('href', '/books')

    const relatedHeading = await screen.findByRole('heading', { name: 'If this caught your eye…' })
    const relatedSection = relatedHeading.closest('section')
    expect(relatedSection).not.toBeNull()
    expect(within(relatedSection!).getByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()
    expect(
      within(relatedSection!).getByRole('heading', { name: 'The Psychology of Money' }),
    ).toBeInTheDocument()
    expect(
      within(relatedSection!).getByRole('heading', { name: 'The Alchemist' }),
    ).toBeInTheDocument()
  })

  it('should omit ISBN row when book has no ISBN and disable borrowing when unavailable', async () => {
    signInMember()
    const unavailableBook: Book = {
      id: 'BK-003',
      title: 'The Alchemist',
      author: 'Paulo Coelho',
      genre: 'Fiction',
      description: 'A young shepherd travels in search of his personal legend.',
      publishedYear: 1988,
      totalCopies: 4,
      availableCopies: 0,
      rating: 4.6,
    }
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(
      catalogBooks.map((item) => (item.id === 'BK-003' ? unavailableBook : item)),
    )

    renderBookDetailsAt('/books/BK-003')

    expect(await screen.findByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(screen.getByText('● On loan')).toBeInTheDocument()
    expect(screen.queryByText('ISBN')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Borrow this book →' })).toBeDisabled()
  })

  it('should disable borrowing and hide the sign-in notice for guests when a book is unavailable', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(catalogBooks)

    renderBookDetailsAt('/books/BK-003')

    expect(await screen.findByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Borrow this book →' })).toBeDisabled()
    expect(
      screen.getByText('All copies are currently on loan. Check back soon.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('All 4 copies are currently on loan').parentElement?.querySelector('img'),
    ).toBeNull()
    expect(
      screen.queryByRole('status', { name: 'Member sign-in required' }),
    ).not.toBeInTheDocument()
  })

  it('should display guest authentication notice when an unauthenticated user clicks borrow', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(catalogBooks)

    renderBookDetailsAt('/books/BK-001')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(
      screen.getByText('Sign in to borrow. You can have up to 3 active loans.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Borrow this book →' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const notice = screen.getByRole('status', { name: 'Member sign-in required' })
    expect(within(notice).getByRole('link', { name: 'Log in to borrow' })).toHaveAttribute(
      'href',
      '/login',
    )
    expect(within(notice).getByRole('link', { name: 'Join the library' })).toHaveAttribute(
      'href',
      '/register',
    )
  })

  it('should allow an authenticated member to borrow and return a book via confirmation dialogs', async () => {
    const user = userEvent.setup()
    signInMember()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(catalogBooks)

    renderBookDetailsAt('/books/BK-001')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(
      screen.getByText('You can borrow 3 more books. Your next chapter is ready.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Borrow this book →' }))

    const borrowDialog = screen.getByRole('dialog', { name: 'Start a new chapter?' })
    expect(within(borrowDialog).getByText(/1 of 3 loan spaces in use/i)).toBeInTheDocument()

    await user.click(within(borrowDialog).getByRole('button', { name: 'Confirm borrowing' }))

    expect(await screen.findByText('You’re ready to start reading.')).toBeInTheDocument()
    expect(screen.queryByText('Already on your shelf')).not.toBeInTheDocument()
    expect(screen.queryByText(/You have this book on loan · Due /)).not.toBeInTheDocument()
    expect(screen.getByText('Available copies').nextElementSibling).toHaveTextContent('2')
    expect(screen.getByText(/Borrowed .* · Due /)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Return book' }))

    const returnDialog = screen.getByRole('dialog', { name: 'Ready to pass it along?' })
    await user.click(within(returnDialog).getByRole('button', { name: 'Confirm return' }))

    expect(await screen.findByRole('button', { name: 'Borrow this book →' })).toBeEnabled()
    expect(screen.getByText('3 of 5 copies ready for their next reader')).toBeInTheDocument()
    expect(screen.getByText('Book returned to the shelf.')).toBeInTheDocument()
  })

  it('should show on-loan due date status when revisiting a book with an existing active loan', async () => {
    vi.stubEnv('TZ', 'Asia/Colombo')
    signInMember()
    useLoanStore.setState({
      loans: [
        {
          id: 'LN-1',
          bookId: 'BK-001',
          userId: 'USR-1',
          bookTitle: 'Atomic Habits',
          bookAuthor: 'James Clear',
          bookGenre: 'Self-help',
          borrowedAt: '2026-12-31T21:37:00.000Z',
          dueDate: '2027-01-14T21:37:00.000Z',
          status: 'active',
        },
      ],
    })
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(catalogBooks)

    renderBookDetailsAt('/books/BK-001')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(
      screen.getByText('You have this book on loan · Due January 15, 2027'),
    ).toBeInTheDocument()
    expect(screen.getByText('Borrowed January 1, 2027 · Due January 15, 2027')).toBeInTheDocument()
  })

  it('should prevent borrowing when the member already has 3 active loans', async () => {
    signInMember()
    useLoanStore.setState({
      loans: [
        {
          id: 'LN-1',
          bookId: 'BK-002',
          userId: 'USR-1',
          bookTitle: 'Deep Work',
          bookAuthor: 'Cal Newport',
          bookGenre: 'Self-help',
          borrowedAt: '2026-11-10T12:00:00.000Z',
          dueDate: '2026-11-24T12:00:00.000Z',
          status: 'active',
        },
        {
          id: 'LN-2',
          bookId: 'BK-003',
          userId: 'USR-1',
          bookTitle: 'The Alchemist',
          bookAuthor: 'Paulo Coelho',
          bookGenre: 'Fiction',
          borrowedAt: '2026-11-11T12:00:00.000Z',
          dueDate: '2026-11-25T12:00:00.000Z',
          status: 'active',
        },
        {
          id: 'LN-3',
          bookId: 'BK-004',
          userId: 'USR-1',
          bookTitle: 'The Psychology of Money',
          bookAuthor: 'Morgan Housel',
          bookGenre: 'Finance',
          borrowedAt: '2026-11-12T12:00:00.000Z',
          dueDate: '2026-11-26T12:00:00.000Z',
          status: 'active',
        },
      ],
    })
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(catalogBooks)

    renderBookDetailsAt('/books/BK-001')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Borrow this book →' })).toBeDisabled()
    expect(
      screen.getByText(
        'You’ve reached the limit of 3 active loans. Return a book to borrow another.',
      ),
    ).toBeInTheDocument()
  })

  it('should display error state and retry when Try again is clicked', async () => {
    const user = userEvent.setup()
    const fetchBooksSpy = vi
      .spyOn(bookService, 'fetchBooks')
      .mockRejectedValueOnce(new Error('Failed to load books (500)'))
      .mockResolvedValueOnce(catalogBooks)

    renderBookDetailsAt('/books/BK-001')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Failed to load books (500)')

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(fetchBooksSpy).toHaveBeenCalledTimes(2)
    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
  })

  it('should display not-found state when the book ID does not exist', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(catalogBooks)

    renderBookDetailsAt('/books/UNKNOWN-ID')

    expect(await screen.findByRole('heading', { name: 'Book not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse catalog' })).toHaveAttribute('href', '/books')
  })

  it('should show typographic cover until book cover image finishes loading', async () => {
    const bookWithCover: Book = {
      ...sampleBook,
      coverImage: 'https://example.com/atomic-habits.jpg',
    }
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(
      catalogBooks.map((item) => (item.id === 'BK-001' ? bookWithCover : item)),
    )

    renderBookDetailsAt('/books/BK-001')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()

    const coverImg = screen.getByRole('img', { name: 'Atomic Habits cover' })
    const coverFrame = coverImg.parentElement
    expect(coverFrame).not.toBeNull()
    expect(coverImg).toHaveClass('opacity-0')
    expect(within(coverFrame!).getByText('Self-help')).toBeInTheDocument()

    fireEvent.load(coverImg)

    expect(coverImg).toHaveClass('opacity-100')
    expect(within(coverFrame!).queryByText('Self-help')).not.toBeInTheDocument()
  })

  it('should display not-found state without fetching when route parameter is blank', () => {
    const fetchBooksSpy = vi.spyOn(bookService, 'fetchBooks')

    renderBookDetailsAt('/books/%20%20')

    expect(screen.getByRole('heading', { name: 'Book not found' })).toBeInTheDocument()
    expect(fetchBooksSpy).not.toHaveBeenCalled()
  })

  it('should close the borrow dialog when navigating to a different book route', async () => {
    const user = userEvent.setup()
    signInMember()
    vi.spyOn(bookService, 'getBookById').mockImplementation(async (id) => {
      return catalogBooks.find((item) => item.id === id) ?? null
    })
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue(catalogBooks)

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    })
    const router = createMemoryRouter([{ path: '/books/:id', element: <BookDetailsPage /> }], {
      initialEntries: ['/books/BK-001'],
    })

    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Borrow this book →' }))
    expect(screen.getByRole('dialog', { name: 'Start a new chapter?' })).toBeInTheDocument()

    await act(async () => {
      await router.navigate('/books/BK-002')
    })

    expect(await screen.findByRole('heading', { name: 'Deep Work' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
