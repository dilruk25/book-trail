import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import checkGlyph from '../../../assets/icons/check-glyph.svg'
import Badge from '../../../components/ui/Badge.tsx'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import {
  LOAN_PERIOD_DAYS,
  MAX_ACTIVE_LOANS,
  formatLoanDisplayDate,
  type BorrowEligibility,
} from '../../../services/loanService.ts'
import type { Book } from '../../../types/book.ts'
import type { LoanRecord } from '../../../types/loan.ts'
import RelatedBooksSection from './RelatedBooksSection.tsx'

export interface LoanActionFeedback {
  title: string
  message: string
}

export interface BookDetailsSectionProps {
  book: Book | null
  relatedBooks: Book[]
  loans: LoanRecord[]
  effectiveAvailableCopies: number
  isAuthenticated: boolean
  activeLoan?: LoanRecord
  eligibility: BorrowEligibility
  isLoading: boolean
  isError: boolean
  isNotFound: boolean
  errorMessage: string
  guestNoticeVisible: boolean
  actionFeedback: LoanActionFeedback | null
  onRetry: () => void
  onGuestBorrowAttempt: () => void
  onOpenBorrowDialog: () => void
  onOpenReturnDialog: () => void
}

const SECONDARY_LINK_CLASS_NAME =
  'inline-flex min-h-[48px] w-full items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50 md:w-auto'

const PRIMARY_LINK_CLASS_NAME =
  'inline-flex min-h-[48px] items-center justify-center rounded-[8px] bg-[var(--color-accent)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-on-accent)] transition hover:opacity-95'

const BookDetailsSection = ({
  book,
  relatedBooks,
  loans,
  effectiveAvailableCopies,
  isAuthenticated,
  activeLoan,
  eligibility,
  isLoading,
  isError,
  isNotFound,
  errorMessage,
  guestNoticeVisible,
  actionFeedback,
  onRetry,
  onGuestBorrowAttempt,
  onOpenBorrowDialog,
  onOpenReturnDialog,
}: BookDetailsSectionProps) => {
  const location = useLocation()
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const hasCoverImage = Boolean(book?.coverImage && failedSrc !== book.coverImage)

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[36px] md:px-[40px] lg:px-[64px] xl:px-[96px]">
        <Feedback
          variant="loading"
          title="Finding your next read…"
          message="We’re bringing the book details to you."
        />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[36px] md:px-[40px] lg:px-[64px] xl:px-[96px]">
        <Feedback
          variant="error"
          title="We lost our place."
          message={errorMessage}
          action={
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          }
        />
      </div>
    )
  }

  if (isNotFound || !book) {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[36px] md:px-[40px] lg:px-[64px] xl:px-[96px]">
        <section
          aria-labelledby="book-not-found-heading"
          className="flex flex-col items-start gap-[12px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[28px] md:p-[40px]"
        >
          <span
            aria-hidden="true"
            className="text-[32px] leading-[1.1] font-normal text-[var(--color-accent)] md:text-[40px]"
          >
            ⌕
          </span>
          <h1
            id="book-not-found-heading"
            className="font-serif text-[28px] leading-[1.3] font-normal text-[var(--color-text)] md:text-[36px]"
          >
            Book not found
          </h1>
          <p className="text-[15px] leading-[1.55] text-[var(--color-muted)]">
            We could not find a book matching that catalog reference.
          </p>
          <div className="pt-[4px]">
            <Link to="/books" className={PRIMARY_LINK_CLASS_NAME}>
              Browse catalog
            </Link>
          </div>
        </section>
      </div>
    )
  }

  const editionItems = [
    ...(book.isbn ? [{ label: 'ISBN', value: book.isbn }] : []),
    { label: 'Published', value: String(book.publishedYear) },
    { label: 'Total copies', value: String(book.totalCopies) },
    { label: 'Available copies', value: String(effectiveAvailableCopies) },
    { label: 'Rating', value: `${book.rating.toFixed(1)} / 5` },
    { label: 'Loan period', value: `${LOAN_PERIOD_DAYS} days · Free to borrow` },
  ]

  const availabilityMessage = activeLoan
    ? `You have this book on loan · Due ${formatLoanDisplayDate(activeLoan.dueDate)}`
    : effectiveAvailableCopies > 0
      ? `${effectiveAvailableCopies} of ${book.totalCopies} copies ready for their next reader`
      : `All ${book.totalCopies} copies are currently on loan`

  const helperCaption = !isAuthenticated
    ? `Sign in to borrow. You can have up to ${MAX_ACTIVE_LOANS} active loans.`
    : activeLoan
      ? `Borrowed on ${formatLoanDisplayDate(activeLoan.borrowedAt)}. Return anytime within ${LOAN_PERIOD_DAYS} days.`
      : eligibility.reason === 'loan-limit-reached'
        ? `You’ve reached the limit of ${MAX_ACTIVE_LOANS} active loans. Return a book to borrow another.`
        : eligibility.reason === 'unavailable'
          ? 'All copies are currently on loan. Check back soon.'
          : `You can borrow ${eligibility.remainingSlots} more ${eligibility.remainingSlots === 1 ? 'book' : 'books'}. Your next chapter is ready.`

  return (
    <div className="w-full">
      <nav
        aria-label="Breadcrumb"
        className="mx-auto w-full max-w-[1440px] px-[24px] py-[24px] md:px-[40px] lg:px-[64px] xl:px-[96px]"
      >
        <ol className="flex flex-wrap items-center gap-[8px] text-[13px] leading-[1.55] text-[var(--color-muted)]">
          <li>
            <Link to="/books" className="hover:text-[var(--color-accent)] hover:underline">
              Explore books
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>{book.genre}</li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-[var(--color-text)]">
            {book.title}
          </li>
        </ol>
      </nav>

      <section
        aria-labelledby="book-details-title"
        className="mx-auto w-full max-w-[1440px] px-[24px] pb-[36px] md:px-[40px] md:pb-[48px] lg:px-[64px] xl:px-[96px]"
      >
        <article className="flex flex-col gap-[20px] md:gap-[32px] lg:flex-row lg:items-start lg:gap-[64px]">
          <div className="flex w-full shrink-0 flex-col items-center gap-[24px] rounded-[20px] bg-[var(--color-tint)] px-[24px] py-[40px] md:px-[40px] lg:w-[420px]">
            <div className="relative h-[408px] w-[272px] max-w-full shrink-0 overflow-hidden rounded-[16px]">
              {hasCoverImage && book.coverImage ? (
                <img
                  src={book.coverImage}
                  alt={`${book.title} cover`}
                  onError={() => setFailedSrc(book.coverImage ?? null)}
                  className="size-full rounded-[16px] object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex size-full flex-col justify-between rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[24px] text-left shadow-xs"
                >
                  <span className="text-[11px] font-semibold tracking-wider text-[var(--color-accent)] uppercase">
                    {book.genre}
                  </span>
                  <span className="line-clamp-4 font-serif text-[22px] leading-snug font-medium text-[var(--color-text)]">
                    {book.title}
                  </span>
                  <span className="line-clamp-1 text-[14px] text-[var(--color-muted)]">
                    {book.author}
                  </span>
                </div>
              )}
            </div>
            <p className="w-full text-[13px] leading-[1.55] text-[var(--color-muted)]">
              A little possibility between every page.
            </p>
          </div>

          <div className="flex flex-1 flex-col items-start gap-[16px]">
            <Badge available={effectiveAvailableCopies > 0} />

            <h1
              id="book-details-title"
              className="font-serif text-[36px] leading-[1.18] font-normal text-[var(--color-text)] md:text-[48px]"
            >
              {book.title}
            </h1>

            <p className="text-[20px] leading-[1.55] text-[var(--color-muted)]">by {book.author}</p>

            <p className="text-[13px] leading-[1.55] font-medium text-[var(--color-accent)]">
              {book.genre} · ★ {book.rating.toFixed(1)} / 5
            </p>

            <p className="text-[17px] leading-[1.55] text-[var(--color-text)]">
              {book.description}
            </p>

            <dl className="flex w-full flex-col gap-[10px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px] text-[14px] leading-[1.55]">
              {editionItems.map((item) => (
                <div key={item.label} className="grid grid-cols-[124px_1fr] gap-[12px]">
                  <dt className="text-[var(--color-muted)]">{item.label}</dt>
                  <dd className="font-medium text-[var(--color-text)]">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex w-full items-start gap-[8px]">
              <img
                src={checkGlyph}
                alt=""
                width={24}
                height={24}
                className="icon-adaptive size-6 shrink-0"
              />
              <p className="flex-1 text-[14px] leading-[1.55] font-medium text-[var(--color-accent)]">
                {availabilityMessage}
              </p>
            </div>

            {actionFeedback && (
              <Feedback
                compact
                variant="success"
                title={actionFeedback.title}
                message={actionFeedback.message}
              />
            )}

            <div className="flex w-full flex-col gap-[12px] md:w-auto md:flex-row md:items-center">
              {!isAuthenticated ? (
                <Button
                  variant="primary"
                  onClick={onGuestBorrowAttempt}
                  className="w-full md:w-auto"
                >
                  Borrow this book →
                </Button>
              ) : activeLoan ? (
                <>
                  <span className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[var(--color-tint)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] md:w-auto">
                    Already on your shelf
                  </span>
                  <Button
                    variant="primary"
                    onClick={onOpenReturnDialog}
                    className="w-full md:w-auto"
                  >
                    Return book
                  </Button>
                </>
              ) : (
                <Button
                  variant="primary"
                  disabled={!eligibility.canBorrow}
                  onClick={onOpenBorrowDialog}
                  className="w-full md:w-auto"
                >
                  Borrow this book →
                </Button>
              )}

              <Link to="/books" className={SECONDARY_LINK_CLASS_NAME}>
                Back to explore
              </Link>
            </div>

            <p className="text-[12px] leading-[1.55] text-[var(--color-muted)]">{helperCaption}</p>

            {guestNoticeVisible && !isAuthenticated && (
              <div
                role="status"
                aria-label="Member sign-in required"
                className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px]"
              >
                <p className="text-[14px] leading-[1.55] font-medium text-[var(--color-text)]">
                  Sign in with your BookTrail member account to borrow {book.title} for{' '}
                  {LOAN_PERIOD_DAYS} days.
                </p>
                <div className="flex flex-wrap items-center gap-[12px]">
                  <Link to="/login" state={{ from: location }} className={PRIMARY_LINK_CLASS_NAME}>
                    Log in to borrow
                  </Link>
                  <Link
                    to="/register"
                    state={{ from: location }}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50"
                  >
                    Join the library
                  </Link>
                </div>
              </div>
            )}
          </div>
        </article>
      </section>

      <RelatedBooksSection books={relatedBooks} loans={loans} />
    </div>
  )
}

export default BookDetailsSection
