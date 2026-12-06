import BookCard from '../../../components/ui/BookCard.tsx'
import Button from '../../../components/ui/Button.tsx'
import Pagination from '../../../components/ui/Pagination.tsx'
import type { Book, PaginationToken } from '../../../types/book.ts'

export interface BookCollectionSectionProps {
  items: Book[]
  totalCatalogCount: number
  totalFilteredCount: number
  currentPage: number
  totalPages: number
  startIndex: number
  endIndex: number
  paginationTokens: PaginationToken[]
  isLoading: boolean
  isError: boolean
  isEmpty: boolean
  errorMessage: string
  onPageChange: (page: number) => void
  onRetry: () => void
  onResetFilters: () => void
}

const BookCollectionSection = ({
  items,
  totalCatalogCount,
  totalFilteredCount,
  currentPage,
  totalPages,
  startIndex,
  endIndex,
  paginationTokens,
  isLoading,
  isError,
  isEmpty,
  errorMessage,
  onPageChange,
  onRetry,
  onResetFilters,
}: BookCollectionSectionProps) => {
  return (
    <section className="w-full bg-[var(--color-background)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[36px] md:gap-[28px] md:px-[40px] md:py-[40px] lg:px-[64px] xl:px-[96px]">
        {isLoading ? (
          <div
            role="status"
            className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] py-12 text-center"
          >
            <p className="text-sm text-[var(--color-muted)]">Loading books...</p>
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] py-12 text-center"
          >
            <p className="text-sm font-medium text-red-600">{errorMessage}</p>
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-[20px] text-[14px] leading-[1.55] text-[var(--color-muted)] md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-[24px]">
              <p>
                {totalFilteredCount > 0
                  ? `Showing ${startIndex}–${endIndex} of ${totalFilteredCount.toLocaleString()} books`
                  : `Showing 0 of ${totalCatalogCount.toLocaleString()} books`}
              </p>
              <p>A whole world on every shelf.</p>
            </div>

            {isEmpty ? (
              <div className="space-y-3 rounded-[12px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] py-12 text-center">
                <p className="text-sm text-[var(--color-muted)]">No books match your filters.</p>
                <Button variant="secondary" onClick={onResetFilters}>
                  Reset filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-[20px] sm:grid-cols-2 md:grid-cols-3 md:gap-[24px]">
                  {items.map((item) => (
                    <BookCard key={item.id} {...item} />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  tokens={paginationTokens}
                  onPageChange={onPageChange}
                />
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default BookCollectionSection
