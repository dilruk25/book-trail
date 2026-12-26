import type { PaginationToken } from '../../types/book.ts'

export interface PaginationProps {
  currentPage: number
  totalPages: number
  tokens: PaginationToken[]
  onPageChange: (page: number) => void
}

const CONTROL_BASE_CLASS =
  'inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[8px] px-[10px] py-[10px] text-[14px] leading-[1.45] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[48px] sm:min-w-[48px]'
const SECONDARY_CLASS =
  'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-accent)] hover:bg-[var(--color-tint)]/50'
const PRIMARY_CLASS = 'bg-[var(--color-accent)] text-[var(--color-on-accent)] hover:opacity-95'

const Pagination = ({ currentPage, totalPages, tokens, onPageChange }: PaginationProps) => {
  if (totalPages <= 1) {
    return null
  }

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-[6px] sm:gap-[8px]"
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className={`${CONTROL_BASE_CLASS} ${SECONDARY_CLASS} sm:gap-[6px] sm:px-[22px] sm:py-[13px]`}
      >
        <span>←</span> <span className="sr-only sm:not-sr-only">Previous</span>
      </button>

      {tokens.map((token, index) =>
        token === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden="true"
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] px-[10px] py-[10px] text-[14px] leading-[1.45] font-semibold sm:min-h-[48px] sm:min-w-[48px] sm:px-[16px] sm:py-[12px] ${SECONDARY_CLASS}`}
          >
            …
          </span>
        ) : (
          <button
            key={token}
            type="button"
            aria-current={token === currentPage ? 'page' : undefined}
            onClick={() => onPageChange(token)}
            className={`${CONTROL_BASE_CLASS} ${token === currentPage ? PRIMARY_CLASS : SECONDARY_CLASS} sm:px-[16px] sm:py-[12px]`}
          >
            {token}
          </button>
        ),
      )}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className={`${CONTROL_BASE_CLASS} ${SECONDARY_CLASS} sm:gap-[6px] sm:px-[22px] sm:py-[13px]`}
      >
        <span className="sr-only sm:not-sr-only">Next</span> <span>→</span>
      </button>
    </nav>
  )
}

export default Pagination
