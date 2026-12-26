import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Badge from '../../../components/ui/Badge.tsx'
import Button from '../../../components/ui/Button.tsx'
import Dialog from '../../../components/ui/Dialog.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import { getEffectiveAvailableCopies } from '../../../services/loanService.ts'
import type { AuthUser } from '../../../types/auth.ts'
import type { Book } from '../../../types/book.ts'
import type { LoanRecord } from '../../../types/loan.ts'

export interface AdminActionFeedback {
  title: string
  message: string
}

export interface AdminDashboardSectionProps {
  user: AuthUser | null
  books: Book[]
  loans: LoanRecord[]
  isLoading: boolean
  isError: boolean
  errorMessage: string
  isFormOpen: boolean
  actionFeedback: AdminActionFeedback | null
  bookPendingDelete: Book | null
  isDeleting: boolean
  deleteError: string | null
  formSlot?: ReactNode
  onRetry: () => void
  onOpenCreate: () => void
  onOpenEdit: (book: Book) => void
  onRequestDelete: (book: Book) => void
  onConfirmDelete: () => void
  onCloseDeleteDialog: () => void
  onDismissFeedback: () => void
}

const ROW_GRID_CLASSES =
  'lg:grid lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_64px_170px_64px_auto] lg:items-center lg:gap-[16px]'

const AdminDashboardSection = ({
  user,
  books,
  loans,
  isLoading,
  isError,
  errorMessage,
  isFormOpen,
  actionFeedback,
  bookPendingDelete,
  isDeleting,
  deleteError,
  formSlot,
  onRetry,
  onOpenCreate,
  onOpenEdit,
  onRequestDelete,
  onConfirmDelete,
  onCloseDeleteDialog,
  onDismissFeedback,
}: AdminDashboardSectionProps) => {
  const totalCopies = books.reduce((sum, book) => sum + book.totalCopies, 0)
  const effectiveAvailableTotal = books.reduce(
    (sum, book) => sum + getEffectiveAvailableCopies(book, loans),
    0,
  )

  return (
    <section
      aria-labelledby="admin-dashboard-title"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[28px] md:px-[40px] md:py-[40px] lg:px-[64px] xl:px-[96px]"
    >
      <header className="flex flex-col justify-between gap-[20px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[24px] md:flex-row md:items-end md:p-[32px]">
        <div className="flex flex-col gap-[8px]">
          <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
            Librarian workspace
          </p>
          <h1
            id="admin-dashboard-title"
            className="font-serif text-[32px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[40px]"
          >
            Dashboard
          </h1>
          <p className="text-[15px] leading-[1.55] text-[var(--color-muted)]">
            Signed in as{' '}
            <span className="font-medium text-[var(--color-text)]">
              {user?.name ?? 'Administrator'}
            </span>{' '}
            ({user?.email ?? 'admin'}).
          </p>
          <p className="rounded-[8px] border border-[var(--color-demo-border)] bg-[var(--color-demo-bg)] px-[12px] py-[8px] text-[13px] leading-[1.5] font-medium text-[var(--color-demo-text)]">
            Changes you make here are temporary and reset when you reload the page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-[12px]">
          <Link
            to="/books"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[20px] py-[12px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50"
          >
            View public catalog
          </Link>
          <Button variant="primary" disabled={isFormOpen} onClick={onOpenCreate}>
            + Add book
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-3">
        <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px]">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase">
            Catalog titles
          </p>
          <p className="mt-[6px] font-serif text-[28px] leading-[1.2] text-[var(--color-text)]">
            {books.length}
          </p>
        </div>
        <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px]">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase">
            Total copies
          </p>
          <p className="mt-[6px] font-serif text-[28px] leading-[1.2] text-[var(--color-text)]">
            {totalCopies}
          </p>
        </div>
        <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px]">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase">
            Available to borrow
          </p>
          <p className="mt-[6px] font-serif text-[28px] leading-[1.2] text-[var(--color-accent)]">
            {effectiveAvailableTotal}
          </p>
        </div>
      </div>

      {actionFeedback && (
        <Feedback
          compact
          variant="success"
          title={actionFeedback.title}
          message={actionFeedback.message}
          action={
            <Button variant="secondary" onClick={onDismissFeedback}>
              Dismiss
            </Button>
          }
        />
      )}

      {formSlot}

      {isLoading ? (
        <Feedback
          variant="loading"
          title="Loading catalog inventory..."
          message="Fetching the latest books for management."
        />
      ) : isError ? (
        <Feedback
          variant="error"
          title="Could not load inventory"
          message={errorMessage}
          action={
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          }
        />
      ) : books.length === 0 ? (
        <Feedback
          variant="empty"
          title="No books in catalog"
          message="The catalog is empty for this session. Add a new book to get started."
          action={
            <Button variant="primary" onClick={onOpenCreate}>
              + Add book
            </Button>
          }
        />
      ) : (
        <div className="lg:overflow-hidden lg:rounded-[16px] lg:border lg:border-[var(--color-border)] lg:bg-[var(--color-surface)]">
          <div
            aria-hidden="true"
            className={`hidden border-b border-[var(--color-border)] bg-[var(--color-tint)]/50 px-[20px] py-[14px] text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase ${ROW_GRID_CLASSES}`}
          >
            <span>Book</span>
            <span>Genre</span>
            <span>Year</span>
            <span>Availability</span>
            <span>Rating</span>
            <span className="text-right">Actions</span>
          </div>

          <ul
            aria-label="Book catalog inventory"
            className="grid grid-cols-1 gap-[16px] md:grid-cols-2 lg:flex lg:flex-col lg:gap-0 lg:divide-y lg:divide-[var(--color-border)]"
          >
            {books.map((book) => {
              const effectiveAvailable = getEffectiveAvailableCopies(book, loans)
              return (
                <li
                  key={book.id}
                  className={`flex flex-col gap-[12px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px] transition lg:rounded-none lg:border-0 lg:bg-transparent lg:px-[20px] lg:py-[16px] lg:hover:bg-[var(--color-tint)]/25 ${ROW_GRID_CLASSES}`}
                >
                  <div className="min-w-0">
                    <h2 className="font-serif text-[19px] leading-[1.35] font-medium text-[var(--color-text)] lg:text-[17px]">
                      <Link
                        to={`/books/${book.id}`}
                        className="hover:text-[var(--color-accent)] hover:underline"
                      >
                        {book.title}
                      </Link>
                    </h2>
                    <p className="mt-[2px] text-[13px] text-[var(--color-muted)]">
                      {book.author} · {book.id}
                      {book.isbn ? ` · ${book.isbn}` : ''}
                    </p>
                  </div>

                  <p className="text-[14px] text-[var(--color-text)]">
                    <span className="font-medium text-[var(--color-muted)] lg:hidden">Genre: </span>
                    {book.genre}
                  </p>

                  <p className="text-[14px] text-[var(--color-muted)]">
                    <span className="font-medium lg:hidden">Year: </span>
                    {book.publishedYear}
                  </p>

                  <div className="flex flex-wrap items-center gap-[8px]">
                    <Badge available={effectiveAvailable > 0} />
                    <span className="text-[13px] text-[var(--color-muted)]">
                      {effectiveAvailable} / {book.totalCopies}
                    </span>
                  </div>

                  <p className="text-[14px] text-[var(--color-text)]">★ {book.rating.toFixed(1)}</p>

                  <div className="flex gap-[8px] pt-[4px] lg:justify-end lg:pt-0">
                    <Button
                      variant="secondary"
                      aria-label={`Edit ${book.title}`}
                      onClick={() => onOpenEdit(book)}
                      className="flex-1 px-[14px] py-[10px] lg:flex-initial"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      aria-label={`Delete ${book.title}`}
                      onClick={() => onRequestDelete(book)}
                      className="flex-1 px-[14px] py-[10px] lg:flex-initial"
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <Dialog
        open={Boolean(bookPendingDelete)}
        title="Remove book from catalog?"
        description={
          bookPendingDelete
            ? `Delete "${bookPendingDelete.title}" by ${bookPendingDelete.author}? This removes the book from the current session catalog.`
            : ''
        }
        confirmLabel="Delete book"
        cancelLabel="Cancel"
        isSubmitting={isDeleting}
        errorMessage={deleteError}
        onConfirm={onConfirmDelete}
        onClose={onCloseDeleteDialog}
      />
    </section>
  )
}

export default AdminDashboardSection
