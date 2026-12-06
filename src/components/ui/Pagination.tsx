import type { PaginationToken } from '../../types/book.ts'
import Button from './Button.tsx'

export interface PaginationProps {
  currentPage: number
  totalPages: number
  tokens: PaginationToken[]
  onPageChange: (page: number) => void
}

const Pagination = ({ currentPage, totalPages, tokens, onPageChange }: PaginationProps) => {
  if (totalPages <= 1) {
    return null
  }

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-[8px]">
      <Button
        variant="secondary"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        ← Previous
      </Button>

      {tokens.map((token, index) =>
        token === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden="true"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)]"
          >
            …
          </span>
        ) : (
          <Button
            key={token}
            variant={token === currentPage ? 'primary' : 'secondary'}
            aria-current={token === currentPage ? 'page' : undefined}
            onClick={() => onPageChange(token)}
          >
            {token}
          </Button>
        ),
      )}

      <Button
        variant="secondary"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next →
      </Button>
    </nav>
  )
}

export default Pagination
