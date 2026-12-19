import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookService from '../services/bookService.ts'
import { useAuthStore } from '../stores/useAuthStore.ts'
import { useLoanStore } from '../stores/useLoanStore.ts'
import type { Book } from '../types/book.ts'
import AdminDashboardPage from './AdminDashboardPage.tsx'

const initialBooks: Book[] = [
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
  },
]

const signInAdmin = () => {
  useAuthStore.getState().setSession({
    user: { id: 'ADM-1', name: 'Jordan Patel', email: 'librarian@booktrail.org', role: 'admin' },
    token: 'bt-sim-admin-test',
  })
}

const mockFetchWithInitialBooks = () =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => initialBooks,
  } as Response)

const renderAdminDashboard = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/books" element={<p>Public Catalog</p>} />
          <Route path="/books/:id" element={<p>Book Details</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    bookService.resetSimulatedBookMutations()
    useAuthStore.getState().clearSession()
    useLoanStore.getState().resetLoans()
    signInAdmin()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    bookService.resetSimulatedBookMutations()
    useAuthStore.getState().clearSession()
    useLoanStore.getState().resetLoans()
  })

  it('shows loading state and handles fetch error with retry', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => initialBooks,
      } as Response)

    renderAdminDashboard()

    expect(screen.getByRole('status')).toHaveTextContent('Loading catalog inventory...')
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load books (500)')

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(await screen.findByRole('link', { name: 'Atomic Habits' })).toBeInTheDocument()
  })

  it('renders inventory with effective available copies accounting for active loans', async () => {
    mockFetchWithInitialBooks()
    useLoanStore.setState({
      loans: [
        {
          id: 'LN-1',
          bookId: 'BK-001',
          userId: 'USR-1',
          bookTitle: 'Atomic Habits',
          bookAuthor: 'James Clear',
          bookGenre: 'Self-help',
          borrowedAt: '2026-11-10T12:00:00.000Z',
          dueDate: '2026-11-24T12:00:00.000Z',
          status: 'active',
        },
      ],
    })

    renderAdminDashboard()

    const inventory = await screen.findByRole('list', { name: 'Book catalog inventory' })
    expect(within(inventory).getByText('2 / 5')).toBeInTheDocument()
    expect(within(inventory).getByText('0 / 4')).toBeInTheDocument()
    expect(
      screen.getByText(/session memory and reset if the page is refreshed/i),
    ).toBeInTheDocument()
  })

  it('validates create book form fields and creates a new book immediately', async () => {
    const user = userEvent.setup()
    mockFetchWithInitialBooks()

    renderAdminDashboard()
    await screen.findByRole('link', { name: 'Atomic Habits' })

    await user.click(screen.getByRole('button', { name: '+ Add book' }))

    const submitButton = screen.getByRole('button', { name: 'Add book' })
    expect(submitButton).toBeDisabled()

    const titleInput = screen.getByLabelText(/^title/i)
    await user.clear(titleInput)
    await user.tab()
    expect(screen.getByText('Book title is required.')).toBeInTheDocument()

    const availableInput = screen.getByLabelText(/available copies/i)
    await user.clear(availableInput)
    await user.type(availableInput, '5')
    await user.tab()
    expect(screen.getByText('Available copies cannot exceed total copies.')).toBeInTheDocument()

    const isbnInput = screen.getByLabelText(/isbn/i)
    await user.type(isbnInput, 'bad-isbn')
    await user.tab()
    expect(screen.getByText('Enter a valid 10- or 13-digit ISBN.')).toBeInTheDocument()

    await user.type(titleInput, 'Project Hail Mary')
    await user.type(screen.getByLabelText(/^author/i), 'Andy Weir')
    await user.type(screen.getByLabelText(/^genre/i), 'Science Fiction')
    await user.type(screen.getByLabelText(/published year/i), '2021')
    await user.clear(screen.getByLabelText(/total copies/i))
    await user.type(screen.getByLabelText(/total copies/i), '4')
    await user.clear(availableInput)
    await user.type(availableInput, '3')
    await user.clear(screen.getByLabelText(/rating/i))
    await user.type(screen.getByLabelText(/rating/i), '4.9')
    await user.clear(isbnInput)
    await user.type(isbnInput, '978-0593135204')
    await user.type(
      screen.getByLabelText(/description/i),
      'An astronaut wakes up alone millions of miles from Earth.',
    )

    expect(submitButton).toBeEnabled()
    await user.click(submitButton)

    expect(await screen.findByText('Book added to catalog.')).toBeInTheDocument()
    const inventory = screen.getByRole('list', { name: 'Book catalog inventory' })
    expect(within(inventory).getByRole('link', { name: 'Project Hail Mary' })).toBeInTheDocument()
    expect(within(inventory).getByText(/BK-003/)).toBeInTheDocument()
  })

  it('pre-populates edit form, preserves book ID, validates updates, and updates immediately', async () => {
    const user = userEvent.setup()
    mockFetchWithInitialBooks()

    renderAdminDashboard()
    await screen.findByRole('link', { name: 'Atomic Habits' })

    await user.click(screen.getByRole('button', { name: 'Edit Atomic Habits' }))

    expect(screen.getByText('Editing BK-001')).toBeInTheDocument()
    const titleInput = screen.getByLabelText(/^title/i)
    expect(titleInput).toHaveValue('Atomic Habits')
    expect(screen.getByLabelText(/^author/i)).toHaveValue('James Clear')
    expect(screen.getByLabelText(/published year/i)).toHaveValue(2018)

    await user.clear(titleInput)
    await user.type(titleInput, 'Atomic Habits (2nd Edition)')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Book details updated.')).toBeInTheDocument()
    const inventory = screen.getByRole('list', { name: 'Book catalog inventory' })
    expect(
      within(inventory).getByRole('link', { name: 'Atomic Habits (2nd Edition)' }),
    ).toBeInTheDocument()
    expect(within(inventory).getByText(/BK-001/)).toBeInTheDocument()
  })

  it('displays submission error feedback when update fails', async () => {
    const user = userEvent.setup()
    mockFetchWithInitialBooks()
    vi.spyOn(bookService, 'updateBook').mockRejectedValueOnce(
      new Error('Update service unavailable'),
    )

    renderAdminDashboard()
    await screen.findByRole('link', { name: 'Atomic Habits' })

    await user.click(screen.getByRole('button', { name: 'Edit Atomic Habits' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Update service unavailable')
    expect(screen.getByRole('heading', { name: 'Edit "Atomic Habits"' })).toBeInTheDocument()
  })

  it('requires confirmation dialog to delete a book and handles deletion errors', async () => {
    const user = userEvent.setup()
    mockFetchWithInitialBooks()
    useLoanStore.setState({
      loans: [
        {
          id: 'LN-1',
          bookId: 'BK-001',
          userId: 'USR-1',
          bookTitle: 'Atomic Habits',
          bookAuthor: 'James Clear',
          bookGenre: 'Self-help',
          borrowedAt: '2026-11-10T12:00:00.000Z',
          dueDate: '2026-11-24T12:00:00.000Z',
          status: 'active',
        },
      ],
    })

    renderAdminDashboard()
    await screen.findByRole('link', { name: 'Atomic Habits' })

    // Cancel keeps the book
    await user.click(screen.getByRole('button', { name: 'Delete The Alchemist' }))
    const cancelDialog = screen.getByRole('dialog', { name: 'Remove book from catalog?' })
    await user.click(within(cancelDialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'The Alchemist' })).toBeInTheDocument()

    // Active loan blocks deleting Atomic Habits and shows error inside dialog
    await user.click(screen.getByRole('button', { name: 'Delete Atomic Habits' }))
    const blockedDialog = screen.getByRole('dialog', { name: 'Remove book from catalog?' })
    await user.click(within(blockedDialog).getByRole('button', { name: 'Delete book' }))
    expect(await within(blockedDialog).findByRole('alert')).toHaveTextContent(
      'Cannot delete this book while it has active loans.',
    )
    await user.click(within(blockedDialog).getByRole('button', { name: 'Cancel' }))

    // Confirming delete on The Alchemist removes it immediately
    await user.click(screen.getByRole('button', { name: 'Delete The Alchemist' }))
    const confirmDialog = screen.getByRole('dialog', { name: 'Remove book from catalog?' })
    await user.click(within(confirmDialog).getByRole('button', { name: 'Delete book' }))

    expect(await screen.findByText('Book removed from catalog.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'The Alchemist' })).not.toBeInTheDocument()
  })
})
