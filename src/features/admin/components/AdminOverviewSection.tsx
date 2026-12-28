import { useState } from 'react'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import { formatLoanDisplayDate } from '../../../services/loanService.ts'
import { getGenreBreakdown, getRecentActivity } from '../../../services/memberService.ts'
import type { Book } from '../../../types/book.ts'
import type { LoanRecord } from '../../../types/loan.ts'
import type { AdminActivityItem, MemberActivityRecord } from '../../../types/member.ts'

export interface AdminOverviewSectionProps {
  books: Book[]
  members: MemberActivityRecord[]
  loans: LoanRecord[]
  currentUserId?: string
  effectiveAvailableTotal: number
  isBooksLoading: boolean
  isBooksError: boolean
  booksErrorMessage: string
  isMembersLoading: boolean
  isMembersError: boolean
  membersErrorMessage: string
  onRetryBooks: () => void
  onRetryMembers: () => void
}

const ACTIVITY_LABELS: Record<AdminActivityItem['kind'], string> = {
  loan: 'Loan',
  return: 'Return',
  login: 'Sign-in',
  member: 'Joined',
}

const AdminOverviewSection = ({
  books,
  members,
  loans,
  currentUserId,
  effectiveAvailableTotal,
  isBooksLoading,
  isBooksError,
  booksErrorMessage,
  isMembersLoading,
  isMembersError,
  membersErrorMessage,
  onRetryBooks,
  onRetryMembers,
}: AdminOverviewSectionProps) => {
  const activeLoans = loans.filter((loan) => loan.status === 'active')
  const [nowMs] = useState(() => Date.now())
  const overdueLoansCount = activeLoans.filter(
    (loan) => new Date(loan.dueDate).getTime() < nowMs,
  ).length
  const signedInMembersCount = members.filter((member) => member.id === currentUserId).length

  const genreBreakdown = getGenreBreakdown(books, loans, 5)
  const hasActiveLoans = activeLoans.length > 0
  const maxGenreValue = Math.max(
    1,
    ...genreBreakdown.map((item) => (hasActiveLoans ? item.activeLoanCount : item.bookCount)),
  )
  const recentActivity = getRecentActivity(members, loans, 6)

  return (
    <div className="flex flex-col gap-[24px]">
      {isBooksError && (
        <Feedback
          compact
          variant="error"
          title="Could not load books"
          message={booksErrorMessage}
          action={
            <Button variant="secondary" onClick={onRetryBooks}>
              Try again
            </Button>
          }
        />
      )}

      {isMembersError && (
        <Feedback
          compact
          variant="error"
          title="Could not load members"
          message={membersErrorMessage}
          action={
            <Button variant="secondary" onClick={onRetryMembers}>
              Try again
            </Button>
          }
        />
      )}

      <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-[6px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px]">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase">
            Total books
          </p>
          <p className="font-serif text-[32px] leading-[1.15] text-[var(--color-text)]">
            {isBooksLoading ? '…' : books.length}
          </p>
          <p className="text-[13px] text-[var(--color-muted)]">
            {isBooksLoading ? 'Loading…' : `${effectiveAvailableTotal} available to borrow`}
          </p>
        </div>

        <div className="flex flex-col gap-[6px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px]">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase">
            Active loans
          </p>
          <p className="font-serif text-[32px] leading-[1.15] text-[var(--color-text)]">
            {activeLoans.length}
          </p>
          <p className="text-[13px] text-[var(--color-muted)]">
            {loans.length === 1 ? '1 loan this session' : `${loans.length} loans this session`}
          </p>
        </div>

        <div className="flex flex-col gap-[6px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px]">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase">
            Members
          </p>
          <p className="font-serif text-[32px] leading-[1.15] text-[var(--color-text)]">
            {isMembersLoading ? '…' : members.length}
          </p>
          <p className="text-[13px] text-[var(--color-muted)]">
            {isMembersLoading ? 'Loading…' : `${signedInMembersCount} currently signed in`}
          </p>
        </div>

        <div className="flex flex-col gap-[6px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px]">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase">
            Overdue loans
          </p>
          <p className="font-serif text-[32px] leading-[1.15] text-[var(--color-accent)]">
            {overdueLoansCount}
          </p>
          <p className="text-[13px] text-[var(--color-muted)]">
            {overdueLoansCount === 0 ? 'None overdue' : 'Past 14 days'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-[24px] lg:grid-cols-2">
        <section
          aria-labelledby="admin-recent-activity-heading"
          className="flex flex-col gap-[16px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[24px]"
        >
          <div className="flex flex-col gap-[4px]">
            <h2
              id="admin-recent-activity-heading"
              className="font-serif text-[24px] leading-[1.3] font-normal text-[var(--color-text)]"
            >
              Recent activity
            </h2>
            <p className="text-[14px] text-[var(--color-muted)]">
              Sign-ins, loans, and new members.
            </p>
          </div>

          {isMembersLoading ? (
            <Feedback
              compact
              variant="loading"
              title="Loading activity…"
              message="Checking recent events."
            />
          ) : recentActivity.length === 0 ? (
            <Feedback
              compact
              variant="empty"
              title="No activity yet"
              message="New sign-ins and loans show up here."
            />
          ) : (
            <ul className="divide-y divide-[var(--color-border)]">
              {recentActivity.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col justify-between gap-[6px] py-[12px] first:pt-0 last:pb-0 sm:flex-row sm:items-start"
                >
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <div className="flex flex-wrap items-center gap-[8px]">
                      <span className="rounded-[40px] bg-[var(--color-tint)] px-[8px] py-[2px] text-[11px] font-semibold text-[var(--color-accent)]">
                        {ACTIVITY_LABELS[item.kind]}
                      </span>
                      <p className="text-[14px] font-medium text-[var(--color-text)]">
                        {item.title}
                      </p>
                    </div>
                    <p className="truncate text-[13px] text-[var(--color-muted)]">{item.detail}</p>
                  </div>
                  <p className="shrink-0 text-[12px] text-[var(--color-muted)]">
                    {formatLoanDisplayDate(item.timestamp)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="admin-genre-insights-heading"
          className="flex flex-col gap-[16px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[24px]"
        >
          <h2
            id="admin-genre-insights-heading"
            className="font-serif text-[24px] leading-[1.3] font-normal text-[var(--color-text)]"
          >
            {hasActiveLoans ? 'Loans by genre' : 'Books by genre'}
          </h2>

          {isBooksLoading ? (
            <Feedback compact variant="loading" title="Loading genres…" message="Counting books…" />
          ) : genreBreakdown.length === 0 ? (
            <Feedback
              compact
              variant="empty"
              title="No genre data yet"
              message="Add a book to see genre counts."
            />
          ) : (
            <ul className="flex flex-col gap-[14px]">
              {genreBreakdown.map((item) => {
                const value = hasActiveLoans ? item.activeLoanCount : item.bookCount
                const widthPct = Math.round((value / maxGenreValue) * 100)
                return (
                  <li key={item.genre} className="flex flex-col gap-[6px]">
                    <div className="flex items-center justify-between gap-[12px] text-[14px]">
                      <span className="font-medium text-[var(--color-text)]">{item.genre}</span>
                      <span className="text-[13px] text-[var(--color-muted)]">
                        {hasActiveLoans
                          ? `${item.activeLoanCount} ${item.activeLoanCount === 1 ? 'loan' : 'loans'} · ${item.bookCount} ${item.bookCount === 1 ? 'title' : 'titles'}`
                          : `${item.bookCount} ${item.bookCount === 1 ? 'title' : 'titles'}`}
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="h-[10px] w-full overflow-hidden rounded-full bg-[var(--color-tint)]"
                    >
                      <div
                        className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

export default AdminOverviewSection
