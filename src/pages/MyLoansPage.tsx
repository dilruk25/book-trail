import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import Badge from '../components/ui/Badge.tsx'
import Button from '../components/ui/Button.tsx'
import Feedback from '../components/ui/Feedback.tsx'
import {
  MAX_ACTIVE_LOANS,
  formatLoanDisplayDate,
  getActiveLoansForUser,
} from '../services/loanService.ts'
import { useAuthState } from '../stores/useAuthStore.ts'
import { useLoanState } from '../stores/useLoanStore.ts'

const MyLoansPage = () => {
  const { user } = useAuthState()
  const { loans, returnBook } = useLoanState()
  const [returningLoanId, setReturningLoanId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [returnedTitle, setReturnedTitle] = useState<string | null>(null)

  const userId = user?.id ?? ''

  const activeLoans = useMemo(() => getActiveLoansForUser(loans, userId), [loans, userId])

  const returnedLoans = useMemo(
    () => loans.filter((loan) => loan.userId === userId && loan.status === 'returned'),
    [loans, userId],
  )

  const handleReturnLoan = async (loanId: string, bookTitle: string) => {
    setReturningLoanId(loanId)
    setActionError(null)
    setReturnedTitle(null)

    try {
      await returnBook(loanId)
      setReturnedTitle(bookTitle)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to return this book.')
    } finally {
      setReturningLoanId(null)
    }
  }

  return (
    <section
      aria-labelledby="my-loans-heading"
      className="mx-auto flex w-full max-w-[960px] flex-col gap-[28px] py-[16px] md:py-[24px]"
    >
      <div className="flex flex-col gap-[10px]">
        <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
          Your library
        </p>
        <h1
          id="my-loans-heading"
          className="font-serif text-[32px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[42px]"
        >
          My loans
        </h1>
        <p className="text-[15px] leading-[1.6] text-[var(--color-muted)]">
          {user ? `${user.name} · ` : ''}
          {activeLoans.length} of {MAX_ACTIVE_LOANS} active{' '}
          {activeLoans.length === 1 ? 'loan' : 'loans'}
        </p>
      </div>

      {actionError && (
        <Feedback variant="error" title="Could not return book." message={actionError} compact />
      )}

      {returnedTitle && (
        <Feedback
          variant="success"
          title="Book returned to the shelf."
          message={`${returnedTitle} is now available for other readers.`}
          compact
        />
      )}

      <div className="flex flex-col gap-[16px]">
        <h2 className="font-serif text-[24px] leading-[1.3] font-normal text-[var(--color-text)]">
          Active loans
        </h2>

        {activeLoans.length === 0 ? (
          <Feedback
            variant="empty"
            title="Your reading shelf is open."
            message="You have no active loans right now. Explore the catalog to borrow your next read."
            action={
              <Link
                to="/books"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] bg-[var(--color-accent)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-on-accent)] transition hover:opacity-95"
              >
                Explore books →
              </Link>
            }
          />
        ) : (
          <ul className="flex flex-col gap-[16px]">
            {activeLoans.map((loan) => {
              const isReturning = returningLoanId === loan.id
              return (
                <li
                  key={loan.id}
                  className="flex flex-col justify-between gap-[16px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px] sm:flex-row sm:items-center md:p-[24px]"
                >
                  <div className="flex min-w-0 flex-col gap-[6px]">
                    <Badge available={false} className="self-start" />
                    <Link
                      to={`/books/${loan.bookId}`}
                      className="font-serif text-[22px] leading-[1.35] font-medium text-[var(--color-text)] hover:text-[var(--color-accent)] hover:underline"
                    >
                      {loan.bookTitle}
                    </Link>
                    <p className="text-[14px] text-[var(--color-muted)]">
                      {loan.bookAuthor} · {loan.bookGenre}
                    </p>
                    <p className="text-[13px] text-[var(--color-muted)]">
                      Borrowed {formatLoanDisplayDate(loan.borrowedAt)} · Due{' '}
                      <span className="font-medium text-[var(--color-text)]">
                        {formatLoanDisplayDate(loan.dueDate)}
                      </span>
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    disabled={returningLoanId !== null}
                    onClick={() => {
                      void handleReturnLoan(loan.id, loan.bookTitle)
                    }}
                    className="w-full shrink-0 sm:w-auto"
                  >
                    {isReturning ? 'Returning…' : `Return ${loan.bookTitle}`}
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {returnedLoans.length > 0 && (
        <div className="flex flex-col gap-[16px] border-t border-[var(--color-border)] pt-[24px]">
          <h2 className="font-serif text-[22px] leading-[1.3] font-normal text-[var(--color-text)]">
            Borrowing history
          </h2>

          <ul className="flex flex-col gap-[12px]">
            {returnedLoans.map((loan) => (
              <li
                key={loan.id}
                className="flex flex-col justify-between gap-[8px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[20px] py-[16px] sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <Link
                    to={`/books/${loan.bookId}`}
                    className="font-serif text-[18px] font-medium text-[var(--color-text)] hover:text-[var(--color-accent)] hover:underline"
                  >
                    {loan.bookTitle}
                  </Link>
                  <p className="text-[13px] text-[var(--color-muted)]">{loan.bookAuthor}</p>
                </div>
                <p className="text-[13px] text-[var(--color-muted)]">
                  Returned {loan.returnedAt ? formatLoanDisplayDate(loan.returnedAt) : 'recently'}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default MyLoansPage
