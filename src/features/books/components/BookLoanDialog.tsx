import Dialog from '../../../components/ui/Dialog.tsx'
import {
  LOAN_PERIOD_DAYS,
  MAX_ACTIVE_LOANS,
  computeDueDateIso,
} from '../../../services/loanService.ts'
import { formatDisplayDate } from '../../../services/timeService.ts'

export type BookLoanDialogMode = 'borrow' | 'return'

export interface BookLoanDialogProps {
  mode: BookLoanDialogMode | null
  bookTitle: string
  activeLoanCount: number
  isSubmitting: boolean
  errorMessage: string | null
  onConfirm: () => void
  onClose: () => void
}

const BookLoanDialog = ({
  mode,
  bookTitle,
  activeLoanCount,
  isSubmitting,
  errorMessage,
  onConfirm,
  onClose,
}: BookLoanDialogProps) => {
  if (!mode) {
    return null
  }

  const isReturn = mode === 'return'
  const dueDateLabel = formatDisplayDate(computeDueDateIso(new Date(), LOAN_PERIOD_DAYS))
  const nextActiveCount = Math.min(MAX_ACTIVE_LOANS, activeLoanCount + 1)

  const title = isReturn ? 'Ready to pass it along?' : 'Start a new chapter?'
  const description = isReturn
    ? `Return ${bookTitle} today. It will move to your history and be available for another reader.`
    : `Borrow ${bookTitle} for ${LOAN_PERIOD_DAYS} days. Return it by ${dueDateLabel}. You’ll have ${nextActiveCount} of ${MAX_ACTIVE_LOANS} loan spaces in use.`

  return (
    <Dialog
      open
      title={title}
      description={description}
      confirmLabel={isReturn ? 'Confirm return' : 'Confirm borrowing'}
      cancelLabel="Keep reading"
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}

export default BookLoanDialog
