import { useEffect, useId, useRef } from 'react'
import Button from './Button.tsx'

export interface DialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  isSubmitting?: boolean
  errorMessage?: string | null
  onConfirm: () => void
  onClose: () => void
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const Dialog = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Keep reading',
  isSubmitting = false,
  errorMessage,
  onConfirm,
  onClose,
}: DialogProps) => {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const cancelButtonRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) {
      return
    }

    const previousFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    cancelButtonRef.current?.focus()

    return () => {
      previousFocused?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return
      }

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      )
      if (focusables.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !dialogRef.current.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !dialogRef.current.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, isSubmitting])

  if (!open) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-[16px]"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="flex w-full max-w-[343px] flex-col items-start gap-[16px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[24px] py-[32px] shadow-xl sm:max-w-[480px] sm:p-[32px]"
      >
        <h2
          id={titleId}
          className="font-serif text-[30px] leading-[1.35] font-normal text-[var(--color-text)]"
        >
          {title}
        </h2>
        <p id={descriptionId} className="text-[16px] leading-[1.5] text-[var(--color-muted)]">
          {description}
        </p>

        {errorMessage && (
          <p role="alert" className="text-[14px] font-medium text-red-600 dark:text-red-400">
            {errorMessage}
          </p>
        )}

        <div className="flex w-full flex-col gap-[12px] pt-[4px] sm:w-auto sm:flex-row">
          <Button
            ref={cancelButtonRef}
            variant="secondary"
            disabled={isSubmitting}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default Dialog
