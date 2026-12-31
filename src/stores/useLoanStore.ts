import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import {
  evaluateBorrowEligibility,
  simulateBorrowRequest,
  simulateReturnRequest,
} from '../services/loanService.ts'
import type { Book } from '../types/book.ts'
import type { LoanRecord } from '../types/loan.ts'

interface LoanState {
  loans: LoanRecord[]
  borrowBook: (book: Book, userId: string) => Promise<LoanRecord>
  returnBook: (loanId: string) => Promise<LoanRecord>
  resetLoans: () => void
}

/** Zustand store managing client-side borrowing and returning records across BookTrail views. */
export const useLoanStore = create<LoanState>((set, get) => ({
  loans: [],
  borrowBook: async (book, userId) => {
    const createdLoan = await simulateBorrowRequest(book, get().loans, userId)
    const latestEligibility = evaluateBorrowEligibility(book, get().loans, userId)
    if (!latestEligibility.canBorrow) {
      throw new Error('This loan request can no longer be completed.')
    }
    set((state) => ({
      loans: [createdLoan, ...state.loans],
    }))
    return createdLoan
  },
  returnBook: async (loanId) => {
    const targetLoan = get().loans.find((loan) => loan.id === loanId)
    if (!targetLoan) {
      throw new Error('Loan record could not be found.')
    }

    const updatedLoan = await simulateReturnRequest(targetLoan)
    if (get().loans.find((loan) => loan.id === loanId)?.status !== 'active') {
      throw new Error('This loan has already been returned.')
    }
    set((state) => ({
      loans: state.loans.map((loan) => (loan.id === loanId ? updatedLoan : loan)),
    }))
    return updatedLoan
  },
  resetLoans: () => set({ loans: [] }),
}))

/** Shallow-selected loan state and actions for borrowing and returning flows. */
export const useLoanState = () =>
  useLoanStore(
    useShallow((state) => ({
      loans: state.loans,
      borrowBook: state.borrowBook,
      returnBook: state.returnBook,
      resetLoans: state.resetLoans,
    })),
  )
