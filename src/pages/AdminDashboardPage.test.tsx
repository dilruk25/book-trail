import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookService from '../services/bookService.ts'
import * as memberService from '../services/memberService.ts'
import { useAuthStore } from '../stores/useAuthStore.ts'
import { useLoanStore } from '../stores/useLoanStore.ts'
import type { Book } from '../types/book.ts'
import type { Member } from '../types/member.ts'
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

const initialMembers: Member[] = [
  {
    id: 'ADM-1',
    name: 'Kamal Dassanayake',
    email: 'kamal24@gmail.com',
    role: 'admin',
    joinedAt: '2026-01-10T09:00:00.000Z',
    status: 'active',
  },
  {
    id: 'USR-1',
    name: 'Dilruk Jayasinghe',
    email: 'dilruk@gmail.com',
    role: 'member',
    joinedAt: '2026-03-14T10:30:00.000Z',
    status: 'active',
  },
  {
    id: 'USR-104',
    name: 'Ravindu Bandara',
    email: 'ravindu.bandara@booktrail.org',
    role: 'member',
    joinedAt: '2026-07-03T08:50:00.000Z',
    status: 'inactive',
  },
]

const signInAdmin = () => {
  useAuthStore.getState().setSession({
    user: {
      id: 'ADM-1',
      name: 'Kamal Dassanayake',
      email: 'kamal24@gmail.com',
      role: 'admin',
    },
    token: 'bt-sim-admin-test',
  })
}

const mockFetchByResource = (books: Book[] = initialBooks, members: Member[] = initialMembers) =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (url.includes('members.json')) {
      return {
        ok: true,
        json: async () => members,
      } as Response
    }
    return {
      ok: true,
      json: async () => books,
    } as Response
  })

const renderAdminDashboard = (initialEntry = '/admin/dashboard') => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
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
    memberService.resetSimulatedMemberState()
    useAuthStore.getState().clearSession()
    useLoanStore.getState().resetLoans()
    signInAdmin()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    bookService.resetSimulatedBookMutations()
    memberService.resetSimulatedMemberState()
    useAuthStore.getState().clearSession()
    useLoanStore.getState().resetLoans()
  })

  it('renders live Overview metrics and supports keyboard tab navigation', async () => {
    const user = userEvent.setup()
    mockFetchByResource()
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

    const overviewTab = screen.getByRole('tab', { name: 'Overview' })
    expect(overviewTab).toHaveAttribute('aria-selected', 'true')
    expect(await screen.findByText('2 available to borrow')).toBeInTheDocument()
    expect(screen.getByText('1 loan this session')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Loans by genre' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Quick actions' })).not.toBeInTheDocument()

    await user.click(overviewTab)
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Catalog' })).toHaveAttribute('aria-selected', 'true')
    expect(await screen.findByRole('link', { name: 'Atomic Habits' })).toBeInTheDocument()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Members' })).toHaveAttribute('aria-selected', 'true')
    expect(await screen.findByRole('heading', { name: 'Members' })).toBeInTheDocument()
  })

  it('shows Catalog loading state and handles fetch error with retry', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('members.json')) {
        return { ok: true, json: async () => initialMembers } as Response
      }
      if (fetchSpy.mock.calls.filter(([arg]) => String(arg).includes('books.json')).length === 1) {
        return { ok: false, status: 500 } as Response
      }
      return { ok: true, json: async () => initialBooks } as Response
    })

    renderAdminDashboard('/admin/dashboard?tab=catalog')

    expect(screen.getByRole('status')).toHaveTextContent('Loading books…')
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load books (500)')

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('link', { name: 'Atomic Habits' })).toBeInTheDocument()
  })

  it('renders inventory with effective available copies accounting for active loans', async () => {
    mockFetchByResource()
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

    renderAdminDashboard('/admin/dashboard?tab=catalog')

    const inventory = await screen.findByRole('list', { name: 'Book catalog inventory' })
    expect(within(inventory).getByText('2 / 5')).toBeInTheDocument()
    expect(within(inventory).getByText('0 / 4')).toBeInTheDocument()
    expect(screen.getByText(/edits reset when you reload the page/i)).toBeInTheDocument()
  })

  it('validates create book form fields and creates a new book immediately', async () => {
    const user = userEvent.setup()
    mockFetchByResource()

    renderAdminDashboard('/admin/dashboard?tab=catalog')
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

    const isbnInput = screen.getByLabelText(/^isbn/i)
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
    await user.clear(screen.getByLabelText(/^rating/i))
    await user.type(screen.getByLabelText(/^rating/i), '4.9')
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
    mockFetchByResource()

    renderAdminDashboard('/admin/dashboard?tab=catalog')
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
    mockFetchByResource()
    vi.spyOn(bookService, 'updateBook').mockRejectedValueOnce(
      new Error('Update service unavailable'),
    )

    renderAdminDashboard('/admin/dashboard?tab=catalog')
    await screen.findByRole('link', { name: 'Atomic Habits' })

    await user.click(screen.getByRole('button', { name: 'Edit Atomic Habits' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Update service unavailable')
    expect(screen.getByRole('heading', { name: 'Edit "Atomic Habits"' })).toBeInTheDocument()
  })

  it('requires confirmation dialog to delete a book and handles deletion errors', async () => {
    const user = userEvent.setup()
    mockFetchByResource()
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

    renderAdminDashboard('/admin/dashboard?tab=catalog')
    await screen.findByRole('link', { name: 'Atomic Habits' })

    await user.click(screen.getByRole('button', { name: 'Delete The Alchemist' }))
    const cancelDialog = screen.getByRole('dialog', { name: 'Remove book from catalog?' })
    await user.click(within(cancelDialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'The Alchemist' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete Atomic Habits' }))
    const blockedDialog = screen.getByRole('dialog', { name: 'Remove book from catalog?' })
    await user.click(within(blockedDialog).getByRole('button', { name: 'Delete book' }))
    expect(await within(blockedDialog).findByRole('alert')).toHaveTextContent(
      'Cannot delete this book while it has active loans.',
    )
    await user.click(within(blockedDialog).getByRole('button', { name: 'Cancel' }))

    await user.click(screen.getByRole('button', { name: 'Delete The Alchemist' }))
    const confirmDialog = screen.getByRole('dialog', { name: 'Remove book from catalog?' })
    await user.click(within(confirmDialog).getByRole('button', { name: 'Delete book' }))

    expect(await screen.findByText('Book removed from catalog.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'The Alchemist' })).not.toBeInTheDocument()
  })

  it('tracks seeded, newly registered, and signed-in members with search and status filtering', async () => {
    const user = userEvent.setup()
    mockFetchByResource()
    memberService.registerMemberRecord(
      { id: 'USR-200', name: 'Samira Chen', email: 'samira@booktrail.org', role: 'member' },
      '2026-12-26T10:00:00.000Z',
    )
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

    renderAdminDashboard('/admin/dashboard?tab=members')

    const memberList = await screen.findByRole('list', { name: 'Library members' })
    // Summary count matches currentUserId (ADM-1) even though Samira also has loginCount > 0.
    expect(screen.getByText('4 total members · 1 currently signed in')).toBeInTheDocument()
    expect(within(memberList).getByText('Samira Chen')).toBeInTheDocument()
    expect(within(memberList).getByText('Signed in')).toBeInTheDocument()
    expect(within(memberList).getByText('1 / 3')).toBeInTheDocument()
    expect(within(memberList).getByText(/1 sign-in/)).toBeInTheDocument()

    await user.type(screen.getByLabelText('Search members by name, email, or ID'), 'ravindu')
    expect(within(memberList).getByText('Ravindu Bandara')).toBeInTheDocument()
    expect(within(memberList).queryByText('Samira Chen')).not.toBeInTheDocument()

    await user.clear(screen.getByLabelText('Search members by name, email, or ID'))
    await user.selectOptions(screen.getByLabelText('Filter members by status'), 'inactive')
    expect(within(memberList).getByText('Ravindu Bandara')).toBeInTheDocument()
    expect(within(memberList).queryByText('Samira Chen')).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Filter members by status'), 'all')
    await user.selectOptions(screen.getByLabelText('Filter members by role'), 'admin')
    expect(within(memberList).getByText('Kamal Dassanayake')).toBeInTheDocument()
    expect(within(memberList).queryByText('Ravindu Bandara')).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Filter members by role'), 'all')
    await user.selectOptions(screen.getByLabelText('Filter members by session'), 'signed-in')
    expect(within(memberList).getByText('Kamal Dassanayake')).toBeInTheDocument()
    expect(within(memberList).queryByText('Samira Chen')).not.toBeInTheDocument()
  })

  it('filters Catalog books by search, genre, effective availability, and rating without genre chips', async () => {
    const user = userEvent.setup()
    mockFetchByResource([
      ...initialBooks,
      {
        id: 'BK-003',
        title: 'Quick Notes',
        author: 'Sam Lee',
        genre: 'History',
        description: 'Short historical essays.',
        publishedYear: 2020,
        totalCopies: 2,
        availableCopies: 1,
        rating: 3.7,
      },
    ])
    useLoanStore.setState({
      loans: [
        {
          id: 'LN-1',
          bookId: 'BK-003',
          userId: 'USR-1',
          bookTitle: 'Quick Notes',
          bookAuthor: 'Sam Lee',
          bookGenre: 'History',
          borrowedAt: '2026-11-10T12:00:00.000Z',
          dueDate: '2026-11-24T12:00:00.000Z',
          status: 'active',
        },
      ],
    })

    renderAdminDashboard('/admin/dashboard?tab=catalog')

    const inventory = await screen.findByRole('list', { name: 'Book catalog inventory' })
    expect(within(inventory).getByRole('link', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(within(inventory).getByRole('link', { name: 'Quick Notes' })).toBeInTheDocument()

    expect(
      screen.queryByRole('group', { name: 'Catalog genre quick filters' }),
    ).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Filter catalog by genre'), 'Fiction')
    expect(within(inventory).getByRole('link', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(within(inventory).queryByRole('link', { name: 'Atomic Habits' })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Filter catalog by genre'), 'All')

    // Availability uses effective copies (Quick Notes has 1 base copy minus 1 active loan = 0)
    await user.selectOptions(screen.getByLabelText('Filter catalog by availability'), 'on-loan')
    expect(within(inventory).getByRole('link', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(within(inventory).getByRole('link', { name: 'Quick Notes' })).toBeInTheDocument()
    expect(within(inventory).queryByRole('link', { name: 'Atomic Habits' })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Filter catalog by availability'), 'all')
    await user.selectOptions(screen.getByLabelText('Filter catalog by rating'), 'below-4.0')
    expect(within(inventory).getByRole('link', { name: 'Quick Notes' })).toBeInTheDocument()
    expect(within(inventory).queryByRole('link', { name: 'Atomic Habits' })).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Search catalog books by title, author, or ISBN'), 'zzzz')
    expect(screen.getByText('No matching books')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByRole('link', { name: 'Atomic Habits' })).toBeInTheDocument()
  })

  it('shows Members loading error with retry', async () => {
    const user = userEvent.setup()
    let memberAttempts = 0
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('members.json')) {
        memberAttempts += 1
        if (memberAttempts === 1) {
          return { ok: false, status: 503 } as Response
        }
        return { ok: true, json: async () => initialMembers } as Response
      }
      return { ok: true, json: async () => initialBooks } as Response
    })

    renderAdminDashboard('/admin/dashboard?tab=members')

    expect(screen.getByRole('status')).toHaveTextContent('Loading members…')
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load members (503)')

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('list', { name: 'Library members' })).toBeInTheDocument()
  })

  it('paginates Catalog books 10 per page, resets on filter change, and clamps after deleting last item', async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    const manyBooks: Book[] = Array.from({ length: 11 }, (_, index) => ({
      id: `BK-${String(index + 1).padStart(3, '0')}`,
      title: `Catalog Book ${index + 1}`,
      author: `Author ${index + 1}`,
      genre: index < 10 ? 'Fiction' : 'History',
      description: `Summary ${index + 1}`,
      publishedYear: 2010 + index,
      totalCopies: 3,
      availableCopies: 2,
      rating: 4.3,
    }))
    mockFetchByResource(manyBooks)

    renderAdminDashboard('/admin/dashboard?tab=catalog')

    expect(await screen.findByText('Showing 1–10 of 11 books')).toBeInTheDocument()
    const inventory = screen.getByRole('list', { name: 'Book catalog inventory' })
    expect(within(inventory).getByRole('link', { name: 'Catalog Book 1' })).toBeInTheDocument()
    expect(
      within(inventory).queryByRole('link', { name: 'Catalog Book 11' }),
    ).not.toBeInTheDocument()

    const panel = document.getElementById('admin-panel-catalog')
    if (panel) {
      panel.scrollIntoView = scrollIntoView
    }

    await user.click(screen.getByRole('button', { name: 'Next →' }))
    expect(screen.getByText('Showing 11–11 of 11 books')).toBeInTheDocument()
    expect(within(inventory).getByRole('link', { name: 'Catalog Book 11' })).toBeInTheDocument()
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })

    // Filter change resets back to page 1
    await user.selectOptions(screen.getByLabelText('Filter catalog by genre'), 'Fiction')
    expect(screen.getByText('Showing 1–10 of 10 books')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument()

    // Clear filter, go to page 2, delete sole item, expect clean clamp back to page 1
    await user.selectOptions(screen.getByLabelText('Filter catalog by genre'), 'All')
    await user.click(screen.getByRole('button', { name: 'Next →' }))
    expect(screen.getByText('Showing 11–11 of 11 books')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete Catalog Book 11' }))
    const dialog = screen.getByRole('dialog', { name: 'Remove book from catalog?' })
    await user.click(within(dialog).getByRole('button', { name: 'Delete book' }))

    expect(await screen.findByText('Showing 1–10 of 10 books')).toBeInTheDocument()
    expect(within(inventory).getByRole('link', { name: 'Catalog Book 1' })).toBeInTheDocument()
  })

  it('paginates Members 10 per page and resets to page 1 when filters change', async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    const manyMembers: Member[] = Array.from({ length: 12 }, (_, index) => ({
      id: `USR-${String(200 + index)}`,
      name: `Member Person ${index + 1}`,
      email: `member${index + 1}@example.com`,
      role: 'member',
      joinedAt: '2026-05-01T10:00:00.000Z',
      status: index === 11 ? 'inactive' : 'active',
    }))
    mockFetchByResource(initialBooks, manyMembers)

    renderAdminDashboard('/admin/dashboard?tab=members')

    expect(await screen.findByText('Showing 1–10 of 12 members')).toBeInTheDocument()
    const memberList = screen.getByRole('list', { name: 'Library members' })
    expect(within(memberList).getByText('Member Person 1')).toBeInTheDocument()
    expect(within(memberList).queryByText('Member Person 11')).not.toBeInTheDocument()

    const panel = document.getElementById('admin-panel-members')
    if (panel) {
      panel.scrollIntoView = scrollIntoView
    }

    await user.click(screen.getByRole('button', { name: 'Next →' }))
    expect(screen.getByText('Showing 11–12 of 12 members')).toBeInTheDocument()
    expect(within(memberList).getByText('Member Person 11')).toBeInTheDocument()
    expect(within(memberList).getByText('Member Person 12')).toBeInTheDocument()
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })

    await user.selectOptions(screen.getByLabelText('Filter members by status'), 'active')
    expect(screen.getByText('Showing 1–10 of 11 members')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page')
  })
})
