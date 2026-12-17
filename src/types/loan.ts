export type LoanStatus = 'active' | 'returned'

export interface LoanRecord {
  id: string
  bookId: string
  userId: string
  bookTitle: string
  bookAuthor: string
  bookGenre: string
  borrowedAt: string
  dueDate: string
  returnedAt?: string
  status: LoanStatus
}
