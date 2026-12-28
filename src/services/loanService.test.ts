import { afterEach, describe, expect, it } from 'vitest'
import { useLoanStore } from '../stores/useLoanStore.ts'
import {
  LOAN_PERIOD_DAYS,
  MAX_ACTIVE_LOANS,
  computeDueDateIso,
  evaluateBorrowEligibility,
  formatLoanDisplayDate,
  getActiveLoanForBook,
  getActiveLoansForUser,
  getEffectiveAvailableCopies,
  simulateBorrowRequest,
  simulateReturnRequest,
} from './loanService.ts'
import type { Book } from '../types/book.ts'
import type { LoanRecord } from '../types/loan.ts'

const sampleBook: Book = {
  id: 'BK-001',
  title: 'Atomic Habits',
  author: 'James Clear',
  genre: 'Self-help',
  description: 'A practical guide to building good habits.',
  publishedYear: 2018,
  totalCopies: 5,
  availableCopies: 3,
  rating: 4.8,
}

const makeLoan = (overrides: Partial<LoanRecord> = {}): LoanRecord => ({
  id: 'LN-1',
  bookId: 'BK-001',
  userId: 'USR-1',
  bookTitle: 'Atomic Habits',
  bookAuthor: 'James Clear',
  bookGenre: 'Self-help',
  borrowedAt: '2026-11-15T12:00:00.000Z',
  dueDate: '2026-11-29T12:00:00.000Z',
  status: 'active',
  ...overrides,
})

describe('loanService', () => {
  it('should compute due date 14 days ahead and format display date cleanly', () => {
    const dueIso = computeDueDateIso(new Date('2026-11-15T12:00:00.000Z'), LOAN_PERIOD_DAYS)

    expect(dueIso).toBe('2026-11-29T12:00:00.000Z')
    expect(formatLoanDisplayDate(dueIso)).toBe('November 29, 2026')
  })

  it('should calculate effective available copies using only active loans', () => {
    const loans: LoanRecord[] = [
      makeLoan({ id: 'LN-1', bookId: 'BK-001', status: 'active' }),
      makeLoan({ id: 'LN-2', bookId: 'BK-001', userId: 'USR-2', status: 'returned' }),
      makeLoan({ id: 'LN-3', bookId: 'BK-002', status: 'active' }),
    ]

    expect(getEffectiveAvailableCopies(sampleBook, loans)).toBe(2)
    expect(
      getEffectiveAvailableCopies({ ...sampleBook, availableCopies: 1 }, [
        makeLoan({ id: 'LN-A', bookId: 'BK-001', status: 'active' }),
        makeLoan({ id: 'LN-B', bookId: 'BK-001', userId: 'USR-2', status: 'active' }),
      ]),
    ).toBe(0)
  })

  it('should filter active loans per user and book', () => {
    const loans: LoanRecord[] = [
      makeLoan({ id: 'LN-1', userId: 'USR-1', bookId: 'BK-001', status: 'active' }),
      makeLoan({ id: 'LN-2', userId: 'USR-1', bookId: 'BK-002', status: 'returned' }),
      makeLoan({ id: 'LN-3', userId: 'USR-2', bookId: 'BK-003', status: 'active' }),
    ]

    expect(getActiveLoansForUser(loans, 'USR-1')).toHaveLength(1)
    expect(getActiveLoanForBook(loans, 'USR-1', 'BK-001')?.id).toBe('LN-1')
    expect(getActiveLoanForBook(loans, 'USR-1', 'BK-002')).toBeUndefined()
  })

  it('should evaluate borrow eligibility across guest, duplicate, limit, unavailable, and eligible states', () => {
    expect(evaluateBorrowEligibility(sampleBook, [])).toEqual({
      canBorrow: false,
      reason: 'unauthenticated',
      activeLoanCount: 0,
      remainingSlots: MAX_ACTIVE_LOANS,
    })

    expect(
      evaluateBorrowEligibility(
        sampleBook,
        [makeLoan({ bookId: 'BK-001', userId: 'USR-1' })],
        'USR-1',
      ),
    ).toMatchObject({ canBorrow: false, reason: 'already-borrowed', activeLoanCount: 1 })

    const threeActiveLoans: LoanRecord[] = [
      makeLoan({ id: 'LN-1', bookId: 'BK-002', userId: 'USR-1' }),
      makeLoan({ id: 'LN-2', bookId: 'BK-003', userId: 'USR-1' }),
      makeLoan({ id: 'LN-3', bookId: 'BK-004', userId: 'USR-1' }),
    ]
    expect(evaluateBorrowEligibility(sampleBook, threeActiveLoans, 'USR-1')).toEqual({
      canBorrow: false,
      reason: 'loan-limit-reached',
      activeLoanCount: 3,
      remainingSlots: 0,
    })

    expect(
      evaluateBorrowEligibility({ ...sampleBook, availableCopies: 0 }, [], 'USR-1'),
    ).toMatchObject({ canBorrow: false, reason: 'unavailable' })

    expect(
      evaluateBorrowEligibility(
        sampleBook,
        [makeLoan({ id: 'LN-1', bookId: 'BK-002', userId: 'USR-1' })],
        'USR-1',
      ),
    ).toEqual({
      canBorrow: true,
      activeLoanCount: 1,
      remainingSlots: 2,
    })
  })

  it('should simulate borrowing and returning a book cleanly', async () => {
    const createdLoan = await simulateBorrowRequest(sampleBook, [], 'USR-1')

    expect(createdLoan.bookId).toBe('BK-001')
    expect(createdLoan.userId).toBe('USR-1')
    expect(createdLoan.status).toBe('active')

    const returnedLoan = await simulateReturnRequest(createdLoan)

    expect(returnedLoan.status).toBe('returned')
    expect(returnedLoan.returnedAt).toBeDefined()

    await expect(simulateReturnRequest(returnedLoan)).rejects.toThrow(
      'This loan has already been returned.',
    )
  })

  it('should reject borrow request when user has reached active loan limit', async () => {
    const fullLoans: LoanRecord[] = [
      makeLoan({ id: 'LN-1', bookId: 'BK-002', userId: 'USR-1' }),
      makeLoan({ id: 'LN-2', bookId: 'BK-003', userId: 'USR-1' }),
      makeLoan({ id: 'LN-3', bookId: 'BK-004', userId: 'USR-1' }),
    ]

    await expect(simulateBorrowRequest(sampleBook, fullLoans, 'USR-1')).rejects.toThrow(
      `You can have at most ${MAX_ACTIVE_LOANS} active loans at a time.`,
    )
  })
})

describe('useLoanStore concurrent borrow guard', () => {
  afterEach(() => {
    useLoanStore.getState().resetLoans()
  })

  it('prevents concurrent borrowBook calls for the same book from creating duplicate loans', async () => {
    useLoanStore.getState().resetLoans()

    const results = await Promise.allSettled([
      useLoanStore.getState().borrowBook(sampleBook, 'USR-1'),
      useLoanStore.getState().borrowBook(sampleBook, 'USR-1'),
    ])

    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
    expect(results.filter((r) => r.status === 'rejected')).toHaveLength(1)
    expect(useLoanStore.getState().loans).toHaveLength(1)
  })

  it('prevents concurrent returnBook calls from overwriting the returned timestamp', async () => {
    useLoanStore.setState({ loans: [makeLoan({ id: 'LN-1', status: 'active' })] })

    const results = await Promise.allSettled([
      useLoanStore.getState().returnBook('LN-1'),
      useLoanStore.getState().returnBook('LN-1'),
    ])

    const fulfilled = results.filter((r) => r.status === 'fulfilled')
    const rejected = results.filter((r) => r.status === 'rejected')

    expect(fulfilled).toHaveLength(1)
    expect(rejected).toHaveLength(1)
    expect(rejected[0].reason).toMatchObject({ message: 'This loan has already been returned.' })
    expect(useLoanStore.getState().loans[0].returnedAt).toBe(fulfilled[0].value.returnedAt)
  })
})
