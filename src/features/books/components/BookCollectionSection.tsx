import BookCard from '../../../components/ui/BookCard.tsx'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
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
    <section
      id="book-collection-section"
      className="scroll-target w-full bg-[var(--color-background)]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[36px] md:gap-[28px] md:px-[40px] md:py-[40px] lg:px-[64px] xl:px-[96px]">
        {isLoading ? (
          <div className="min-h-[60vh]">
            <Feedback
              variant="loading"
              title="Loading books..."
              message="Fetching titles and live copy counts from the catalog."
            />
          </div>
        ) : isError ? (
          <Feedback
            variant="error"
            title="Could not load books"
            message={errorMessage}
            action={
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            }
          />
        ) : (
          <>
            <div className="text-[14px] leading-[1.55] text-[var(--color-muted)]">
              <p>
                {totalFilteredCount > 0
                  ? `Showing ${startIndex}–${endIndex} of ${totalFilteredCount.toLocaleString()} books`
                  : `Showing 0 of ${totalCatalogCount.toLocaleString()} books`}
              </p>
            </div>

            {isEmpty ? (
              <Feedback
                variant="empty"
                title="No books match your filters."
                message="Try clearing a filter or searching with another keyword."
                action={
                  <Button variant="secondary" onClick={onResetFilters}>
                    Reset filters
                  </Button>
                }
              />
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
