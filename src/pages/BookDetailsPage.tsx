import { useMemo, useState } from 'react'
import { useParams } from 'react-router'
import BookDetailsSection, {
  type LoanActionFeedback,
} from '../features/books/components/BookDetailsSection.tsx'
import BookLoanDialog, {
  type BookLoanDialogMode,
} from '../features/books/components/BookLoanDialog.tsx'
import { useBooksQuery } from '../hooks/useBooksQuery.ts'
import { getRelatedBooks } from '../services/bookService.ts'
import {
  evaluateBorrowEligibility,
  formatLoanDisplayDate,
  getActiveLoanForBook,
  getEffectiveAvailableCopies,
} from '../services/loanService.ts'
import { useAuthStore } from '../stores/useAuthStore.ts'
import { useLoanState } from '../stores/useLoanStore.ts'

const BookDetailsPage = () => {
  const { id } = useParams<{ id: string }>()
  const normalizedId = id?.trim() ?? ''
  const isInvalidId = normalizedId.length === 0

  const {
    data: allBooks,
    isLoading,
    isError,
    error,
    refetch,
  } = useBooksQuery({ enabled: !isInvalidId })
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => Boolean(state.user && state.token))
  const { loans, borrowBook, returnBook } = useLoanState()

  const [activeDialog, setActiveDialog] = useState<{
    mode: BookLoanDialogMode
    bookId: string
  } | null>(null)
  const [isSubmittingLoan, setIsSubmittingLoan] = useState(false)
  const [loanActionError, setLoanActionError] = useState<{
    message: string
    bookId: string
  } | null>(null)
  const [actionFeedback, setActionFeedback] = useState<
    (LoanActionFeedback & { bookId: string }) | null
  >(null)
  const [guestNoticeBookId, setGuestNoticeBookId] = useState<string | null>(null)

  const resolvedBook = useMemo(
    () => allBooks?.find((item) => item.id === normalizedId) ?? null,
    [allBooks, normalizedId],
  )

  const relatedBooks = useMemo(() => {
    if (!resolvedBook || !allBooks) {
      return []
    }
    return getRelatedBooks(allBooks, resolvedBook, 3)
  }, [allBooks, resolvedBook])

  const effectiveAvailableCopies = resolvedBook
    ? getEffectiveAvailableCopies(resolvedBook, loans)
    : 0

  const activeLoan =
    resolvedBook && user ? getActiveLoanForBook(loans, user.id, resolvedBook.id) : undefined

  const eligibility = resolvedBook
    ? evaluateBorrowEligibility(resolvedBook, loans, user?.id)
    : {
        canBorrow: false,
        reason: 'unavailable' as const,
        activeLoanCount: 0,
        remainingSlots: 0,
      }

  const handleCloseDialog = () => {
    if (isSubmittingLoan) {
      return
    }
    setActiveDialog(null)
    setLoanActionError(null)
  }

  const handleConfirmDialog = async () => {
    if (!resolvedBook || !user || !activeDialog || activeDialog.bookId !== normalizedId) {
      return
    }

    const targetBookId = resolvedBook.id
    setIsSubmittingLoan(true)
    setLoanActionError(null)

    try {
      if (activeDialog.mode === 'borrow') {
        const createdLoan = await borrowBook(resolvedBook, user.id)
        setActionFeedback({
          bookId: targetBookId,
          title: 'You’re ready to start reading.',
          message: `${resolvedBook.title} is now on your shelf. Please return it by ${formatLoanDisplayDate(createdLoan.dueDate)}.`,
        })
      } else if (activeLoan) {
        await returnBook(activeLoan.id)
        setActionFeedback({
          bookId: targetBookId,
          title: 'Book returned to the shelf.',
          message: `${resolvedBook.title} has been moved to your borrowing history.`,
        })
      }
      setActiveDialog((prev) => (prev?.bookId === targetBookId ? null : prev))
    } catch (err) {
      setLoanActionError({
        bookId: targetBookId,
        message: err instanceof Error ? err.message : 'Unable to complete your library request.',
      })
    } finally {
      setIsSubmittingLoan(false)
    }
  }

  const errorMessage = error instanceof Error ? error.message : 'Unable to load book details.'
  const isNotFound = isInvalidId || (!isLoading && !isError && resolvedBook === null)

  return (
    <>
      <BookDetailsSection
        book={resolvedBook}
        relatedBooks={relatedBooks}
        loans={loans}
        effectiveAvailableCopies={effectiveAvailableCopies}
        isAuthenticated={isAuthenticated}
        activeLoan={activeLoan}
        eligibility={eligibility}
        isLoading={!isInvalidId && isLoading}
        isError={!isInvalidId && isError}
        isNotFound={isNotFound}
        errorMessage={errorMessage}
        guestNoticeVisible={guestNoticeBookId === normalizedId}
        actionFeedback={actionFeedback?.bookId === normalizedId ? actionFeedback : null}
        onRetry={() => {
          void refetch()
        }}
        onGuestBorrowAttempt={() => {
          setGuestNoticeBookId(normalizedId)
          setActionFeedback(null)
        }}
        onOpenBorrowDialog={() => {
          setLoanActionError(null)
          setActionFeedback(null)
          setActiveDialog({ mode: 'borrow', bookId: normalizedId })
        }}
        onOpenReturnDialog={() => {
          setLoanActionError(null)
          setActionFeedback(null)
          setActiveDialog({ mode: 'return', bookId: normalizedId })
        }}
      />

      {resolvedBook && (
        <BookLoanDialog
          mode={activeDialog?.bookId === normalizedId ? activeDialog.mode : null}
          bookTitle={resolvedBook.title}
          activeLoanCount={eligibility.activeLoanCount}
          isSubmitting={isSubmittingLoan}
          errorMessage={loanActionError?.bookId === normalizedId ? loanActionError.message : null}
          onConfirm={() => {
            void handleConfirmDialog()
          }}
          onClose={handleCloseDialog}
        />
      )}
    </>
  )
}

export default BookDetailsPage
