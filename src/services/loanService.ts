import type { Book } from '../types/book.ts'
import type { LoanRecord } from '../types/loan.ts'

export const MAX_ACTIVE_LOANS = 3
export const LOAN_PERIOD_DAYS = 14
const SIMULATED_REQUEST_DELAY_MS = 80

export type BorrowBlockReason =
  'unauthenticated' | 'already-borrowed' | 'loan-limit-reached' | 'unavailable'

export interface BorrowEligibility {
  canBorrow: boolean
  reason?: BorrowBlockReason
  activeLoanCount: number
  remainingSlots: number
}

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

/** Computes an ISO due-date string offset by the given number of days. */
export const computeDueDateIso = (
  fromDate: Date = new Date(),
  days: number = LOAN_PERIOD_DAYS,
): string => {
  const due = new Date(fromDate.getTime())
  due.setUTCDate(due.getUTCDate() + days)
  return due.toISOString()
}

/** Formats an ISO date string as a readable calendar date (e.g. November 29, 2026). */
export const formatLoanDisplayDate = (isoDate: string): string => {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed)
}

/** Returns all active loans belonging to the given user. */
export const getActiveLoansForUser = (loans: LoanRecord[], userId: string): LoanRecord[] =>
  loans.filter((loan) => loan.userId === userId && loan.status === 'active')

/** Finds the active loan for a specific user and book, if one exists. */
export const getActiveLoanForBook = (
  loans: LoanRecord[],
  userId: string,
  bookId: string,
): LoanRecord | undefined =>
  loans.find((loan) => loan.userId === userId && loan.bookId === bookId && loan.status === 'active')

/** Computes remaining available copies after accounting for active client-side loans. */
export const getEffectiveAvailableCopies = (book: Book, loans: LoanRecord[]): number => {
  const activeCountForBook = loans.filter(
    (loan) => loan.bookId === book.id && loan.status === 'active',
  ).length

  return Math.max(0, Math.min(book.totalCopies, book.availableCopies - activeCountForBook))
}

/** Evaluates whether a user is currently allowed to borrow a given book. */
export const evaluateBorrowEligibility = (
  book: Book,
  loans: LoanRecord[],
  userId?: string,
): BorrowEligibility => {
  const normalizedUserId = userId?.trim() ?? ''
  if (normalizedUserId === '') {
    return {
      canBorrow: false,
      reason: 'unauthenticated',
      activeLoanCount: 0,
      remainingSlots: MAX_ACTIVE_LOANS,
    }
  }

  const userActiveLoans = getActiveLoansForUser(loans, normalizedUserId)
  const activeLoanCount = userActiveLoans.length
  const remainingSlots = Math.max(0, MAX_ACTIVE_LOANS - activeLoanCount)

  if (getActiveLoanForBook(loans, normalizedUserId, book.id)) {
    return {
      canBorrow: false,
      reason: 'already-borrowed',
      activeLoanCount,
      remainingSlots,
    }
  }

  if (activeLoanCount >= MAX_ACTIVE_LOANS) {
    return {
      canBorrow: false,
      reason: 'loan-limit-reached',
      activeLoanCount,
      remainingSlots: 0,
    }
  }

  if (getEffectiveAvailableCopies(book, loans) <= 0) {
    return {
      canBorrow: false,
      reason: 'unavailable',
      activeLoanCount,
      remainingSlots,
    }
  }

  return {
    canBorrow: true,
    activeLoanCount,
    remainingSlots,
  }
}

let loanSequence = 0

/** Simulates an asynchronous request to borrow a book and create an active loan record. */
export const simulateBorrowRequest = async (
  book: Book,
  loans: LoanRecord[],
  userId: string,
): Promise<LoanRecord> => {
  await wait(SIMULATED_REQUEST_DELAY_MS)

  const eligibility = evaluateBorrowEligibility(book, loans, userId)
  if (!eligibility.canBorrow) {
    switch (eligibility.reason) {
      case 'unauthenticated':
        throw new Error('Please sign in to borrow a book.')
      case 'already-borrowed':
        throw new Error('This book is already on your shelf.')
      case 'loan-limit-reached':
        throw new Error(`You can have at most ${MAX_ACTIVE_LOANS} active loans at a time.`)
      case 'unavailable':
      default:
        throw new Error('No copies are currently available to borrow.')
    }
  }

  const now = new Date()
  loanSequence += 1

  return {
    id: `LN-${now.getTime()}-${loanSequence}`,
    bookId: book.id,
    userId,
    bookTitle: book.title,
    bookAuthor: book.author,
    bookGenre: book.genre,
    borrowedAt: now.toISOString(),
    dueDate: computeDueDateIso(now, LOAN_PERIOD_DAYS),
    status: 'active',
  }
}

/** Simulates an asynchronous request to return an active loan. */
export const simulateReturnRequest = async (loan: LoanRecord): Promise<LoanRecord> => {
  await wait(SIMULATED_REQUEST_DELAY_MS)

  if (loan.status !== 'active') {
    throw new Error('This loan has already been returned.')
  }

  return {
    ...loan,
    status: 'returned',
    returnedAt: new Date().toISOString(),
  }
}
