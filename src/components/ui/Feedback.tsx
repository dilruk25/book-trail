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

const VARIANT_GLYPHS: Record<Exclude<FeedbackVariant, 'empty'>, string> = {
  loading: '◌',
  error: '!',
  success: '✓',
}

export const SearchGlyphIcon = () => (
  <svg
    aria-hidden="true"
    width="36"
    height="36"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-8 text-[var(--color-accent)] md:size-10"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4.05-4.05" />
  </svg>
)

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
        'flex w-full flex-col items-start border',
        compact && variant === 'success'
          ? 'border-[var(--color-accent)]/35 bg-[var(--color-tint)]/75'
          : 'border-[var(--color-border)] bg-[var(--color-surface)]',
        compact
          ? 'gap-[6px] rounded-[12px] p-[16px] md:px-[20px]'
          : 'gap-[12px] rounded-[16px] p-[28px] md:p-[40px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {compact ? (
        <div className="flex items-center gap-[8px]">
          {variant === 'empty' ? (
            <SearchGlyphIcon />
          ) : (
            <span
              aria-hidden="true"
              className="text-[16px] leading-none font-semibold text-[var(--color-accent)]"
            >
              {VARIANT_GLYPHS[variant]}
            </span>
          )}
          <h2 className="font-sans text-[15px] leading-[1.4] font-semibold text-[var(--color-text)]">
            {title}
          </h2>
        </div>
      ) : (
        <>
          {variant === 'empty' ? (
            <SearchGlyphIcon />
          ) : (
            <span
              aria-hidden="true"
              className="text-[32px] leading-[1.1] font-normal text-[var(--color-accent)] md:text-[40px]"
            >
              {VARIANT_GLYPHS[variant]}
            </span>
          )}
          <h2 className="font-serif text-[24px] leading-[1.3] font-normal text-[var(--color-text)] md:text-[28px]">
            {title}
          </h2>
        </>
      )}
      <p
        className={
          compact
            ? 'text-[14px] leading-[1.5] text-[var(--color-muted)]'
            : 'text-[15px] leading-[1.5] text-[var(--color-muted)]'
        }
      >
        {message}
      </p>
      {action && <div className="pt-[4px]">{action}</div>}
    </div>
  )
}

export default Feedback
