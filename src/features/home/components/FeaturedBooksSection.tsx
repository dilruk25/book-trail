import { useMemo } from 'react'
import { Link } from 'react-router'
import BookCard from '../../../components/ui/BookCard.tsx'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import { useBooksQuery } from '../../../hooks/useBooksQuery.ts'
import { getEffectiveAvailableCopies } from '../../../services/loanService.ts'
import { useBookStore } from '../../../stores/useBookStore.ts'
import { useLoanState } from '../../../stores/useLoanStore.ts'

const FEATURED_BOOK_LIMIT = 3

const FeaturedBooksSection = () => {
  const { data: books = [], isLoading, isError, error, refetch } = useBooksQuery()
  const { loans } = useLoanState()
  const resetFilters = useBookStore((state) => state.resetFilters)

  const featuredBooks = useMemo(
    () =>
      books
        .map((book) => ({
          ...book,
          availableCopies: getEffectiveAvailableCopies(book, loans),
        }))
        .sort((a, b) => {
          const aAvailable = a.availableCopies > 0 ? 1 : 0
          const bAvailable = b.availableCopies > 0 ? 1 : 0
          if (aAvailable !== bAvailable) {
            return bAvailable - aAvailable
          }
          if (a.rating !== b.rating) {
            return b.rating - a.rating
          }
          return a.title.localeCompare(b.title)
        })
        .slice(0, FEATURED_BOOK_LIMIT),
    [books, loans],
  )

  const errorMessage = error instanceof Error ? error.message : 'Unable to load featured books.'

  return (
    <section
      aria-labelledby="featured-books-heading"
      className="w-full bg-[var(--color-background)]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[40px] md:gap-[28px] md:px-[40px] md:py-[52px] lg:px-[64px] xl:px-[96px]">
        <div className="flex flex-col gap-[10px] md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-[6px]">
            <h2
              id="featured-books-heading"
              className="font-serif text-[28px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[34px]"
            >
              On the shelf
            </h2>
            <p className="text-[15px] leading-[1.55] text-[var(--color-muted)]">
              Reader favorites currently ready to borrow.
            </p>
          </div>

          <Link
            to="/books"
            onClick={resetFilters}
            className="inline-flex min-h-[44px] items-center self-start text-[14px] leading-[1.45] font-medium text-[var(--color-accent)] hover:underline md:self-auto"
          >
            View full catalog →
          </Link>
        </div>

        {isLoading ? (
          <Feedback
            variant="loading"
            title="Loading books…"
            message="Fetching current favorites from the catalog."
            compact
          />
        ) : isError ? (
          <Feedback
            variant="error"
            title="Could not load featured books."
            message={errorMessage}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  void refetch()
                }}
              >
                Try again
              </Button>
            }
            compact
          />
        ) : featuredBooks.length === 0 ? (
          <Feedback
            variant="empty"
            title="No featured books available yet."
            message="Visit the catalog to browse all titles on the shelf."
            action={
              <Link
                to="/books"
                onClick={resetFilters}
                className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50"
              >
                View full catalog
              </Link>
            }
            compact
          />
        ) : (
          <div className="grid grid-cols-1 gap-[20px] md:grid-cols-3 md:gap-[24px]">
            {featuredBooks.map((book) => (
              <BookCard key={book.id} {...book} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default FeaturedBooksSection
