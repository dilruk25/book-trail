import type { ReactNode } from 'react'

export type FeedbackVariant = 'loading' | 'empty' | 'error' | 'success'

export interface FeedbackProps {
  variant: FeedbackVariant
  title: string
  message: string
  action?: ReactNode
  className?: string
  compact?: boolean
}

const VARIANT_GLYPHS: Record<FeedbackVariant, string> = {
  loading: '◌',
  empty: '⌕',
  error: '!',
  success: '✓',
}

const Feedback = ({
  variant,
  title,
  message,
  action,
  className,
  compact = false,
}: FeedbackProps) => {
  const role =
    variant === 'error'
      ? 'alert'
      : variant === 'loading' || variant === 'success'
        ? 'status'
        : undefined

  return (
    <div
      role={role}
      className={[
        'flex w-full flex-col items-start gap-[12px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)]',
        compact ? 'p-[24px]' : 'p-[28px] md:p-[40px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        aria-hidden="true"
        className="text-[32px] leading-[1.1] font-normal text-[var(--color-accent)] md:text-[40px]"
      >
        {VARIANT_GLYPHS[variant]}
      </span>
      <h2 className="font-serif text-[24px] leading-[1.3] font-normal text-[var(--color-text)] md:text-[28px]">
        {title}
      </h2>
      <p className="text-[15px] leading-[1.5] text-[var(--color-muted)]">{message}</p>
      {action && <div className="pt-[4px]">{action}</div>}
    </div>
  )
}

export default Feedback
