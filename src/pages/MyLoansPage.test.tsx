import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from '../stores/useAuthStore.ts'
import { useLoanStore } from '../stores/useLoanStore.ts'
import MyLoansPage from './MyLoansPage.tsx'

const renderMyLoansPage = () =>
  render(
    <MemoryRouter initialEntries={['/loans']}>
      <Routes>
        <Route path="/loans" element={<MyLoansPage />} />
        <Route path="/books" element={<h1>Explore destination</h1>} />
        <Route path="/books/:id" element={<h1>Book details destination</h1>} />
      </Routes>
    </MemoryRouter>,
  )

describe('MyLoansPage', () => {
  beforeEach(() => {
    useAuthStore.getState().setSession({
      user: { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
      token: 'bt-sim-member-test',
    })
    useLoanStore.getState().resetLoans()
  })

  afterEach(() => {
    useAuthStore.getState().clearSession()
    useLoanStore.getState().resetLoans()
  })

  it('shows empty state when member has no active loans', () => {
    const { container } = renderMyLoansPage()

    expect(screen.getByRole('heading', { name: 'My loans' })).toBeInTheDocument()
    expect(screen.getByText('Dilruk Jayasinghe · 0 of 3 active loans')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'No active loans' })).toBeInTheDocument()
    expect(screen.queryByText('⌕')).not.toBeInTheDocument()
    expect(container.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explore books →' })).toHaveAttribute('href', '/books')
  })

  it('renders active loans and allows returning a book', async () => {
    const user = userEvent.setup()
    useLoanStore.setState({
      loans: [
        {
          id: 'LN-1',
          bookId: 'BK-001',
          userId: 'USR-1',
          bookTitle: 'Atomic Habits',
          bookAuthor: 'James Clear',
          bookGenre: 'Self-help',
          borrowedAt: '2026-12-01T10:00:00.000Z',
          dueDate: '2026-12-15T10:00:00.000Z',
          status: 'active',
        },
      ],
    })

    renderMyLoansPage()

    expect(screen.getByText('Dilruk Jayasinghe · 1 of 3 active loan')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Atomic Habits' })).toHaveAttribute(
      'href',
      '/books/BK-001',
    )

    const returnButton = screen.getByRole('button', { name: 'Return Atomic Habits' })
    expect(returnButton).toHaveTextContent('Return book')
    await user.click(returnButton)

    expect(await screen.findByText('Book returned')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Borrowing history' })).toBeInTheDocument()
    expect(useLoanStore.getState().loans[0].status).toBe('returned')
  })
})
