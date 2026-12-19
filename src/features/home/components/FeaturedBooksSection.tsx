import { useMemo } from 'react'
import { Link } from 'react-router'
import BookCard from '../../../components/ui/BookCard.tsx'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import { useBooksQuery } from '../../../hooks/useBooksQuery.ts'
import { getEffectiveAvailableCopies } from '../../../services/loanService.ts'
import { useLoanState } from '../../../stores/useLoanStore.ts'

const FEATURED_BOOK_LIMIT = 3

const FeaturedBooksSection = () => {
  const { data: books = [], isLoading, isError, error, refetch } = useBooksQuery()
  const { loans } = useLoanState()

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
      className="w-full border-t border-[var(--color-border)] bg-[var(--color-background)]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[44px] md:gap-[28px] md:px-[40px] md:py-[60px] lg:px-[64px] xl:px-[96px]">
        <div className="flex flex-col gap-[12px] sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-[8px]">
            <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
              Curated shelf
            </p>
            <h2
              id="featured-books-heading"
              className="font-serif text-[28px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[36px]"
            >
              Featured books
            </h2>
          </div>

          <Link
            to="/books"
            className="inline-flex min-h-[44px] items-center self-start text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] hover:underline sm:self-auto"
          >
            Explore all books →
          </Link>
        </div>

        {isLoading ? (
          <Feedback
            variant="loading"
            title="Loading featured books…"
            message="Preparing a few reader favorites from our shelf."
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
                className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50"
              >
                Browse catalog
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
