import { useState } from 'react'
import { Link } from 'react-router'
import Badge from '../../../components/ui/Badge.tsx'
import Button from '../../../components/ui/Button.tsx'
import type { Book } from '../../../types/book.ts'

export interface BookDetailsSectionProps {
  book: Book | null
  isLoading: boolean
  isError: boolean
  isNotFound: boolean
  errorMessage: string
  onRetry: () => void
}

const BookDetailsSection = ({
  book,
  isLoading,
  isError,
  isNotFound,
  errorMessage,
  onRetry,
}: BookDetailsSectionProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const hasCoverImage = Boolean(book?.coverImage && failedSrc !== book.coverImage)

  const metadataItems = book
    ? [
        { label: 'Published year', value: String(book.publishedYear) },
        { label: 'Genre', value: book.genre },
        { label: 'Rating', value: `${book.rating.toFixed(1)} / 5` },
        { label: 'Available copies', value: String(book.availableCopies) },
        { label: 'Total copies', value: String(book.totalCopies) },
        ...(book.isbn ? [{ label: 'ISBN', value: book.isbn }] : []),
      ]
    : []

  return (
    <div className="flex flex-col gap-[24px]">
      <Link
        to="/books"
        className="inline-flex min-h-[44px] items-center gap-[8px] self-start text-[14px] leading-[1.45] font-medium text-[var(--color-accent)] hover:underline"
      >
        ← Back to books
      </Link>

      {isLoading ? (
        <div
          role="status"
          className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] py-12 text-center"
        >
          <p className="text-sm text-[var(--color-muted)]">Loading book details...</p>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center"
        >
          <p className="text-sm font-medium text-red-600 dark:text-red-400">{errorMessage}</p>
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : isNotFound || !book ? (
        <section
          aria-labelledby="book-not-found-heading"
          className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center"
        >
          <h1
            id="book-not-found-heading"
            className="font-serif text-[28px] leading-[1.25] font-normal text-[var(--color-text)]"
          >
            Book not found
          </h1>
          <p className="text-[15px] leading-[1.55] text-[var(--color-muted)]">
            We could not find a book matching that catalog reference.
          </p>
          <Link
            to="/books"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] bg-[var(--color-accent)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-on-accent)] transition hover:opacity-95"
          >
            Browse catalog
          </Link>
        </section>
      ) : (
        <article className="grid grid-cols-1 gap-[28px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[24px] md:grid-cols-[260px_1fr] md:gap-[36px] md:p-[36px]">
          <div className="flex min-h-[300px] items-center justify-center rounded-[8px] bg-[var(--color-tint)] p-[24px]">
            <div className="relative h-[252px] w-[168px] shrink-0 overflow-hidden rounded-[2px]">
              {hasCoverImage && book.coverImage ? (
                <img
                  src={book.coverImage}
                  alt={`${book.title} cover`}
                  onError={() => setFailedSrc(book.coverImage ?? null)}
                  className="size-full rounded-[2px] object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex size-full flex-col justify-between rounded-[2px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left shadow-xs"
                >
                  <span className="text-[10px] font-semibold tracking-wider text-[var(--color-accent)] uppercase">
                    {book.genre}
                  </span>
                  <span className="line-clamp-4 font-serif text-[15px] leading-snug font-medium text-[var(--color-text)]">
                    {book.title}
                  </span>
                  <span className="line-clamp-1 text-[12px] text-[var(--color-muted)]">
                    {book.author}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-[20px]">
            <div className="flex flex-wrap items-center gap-[12px]">
              <Badge available={book.availableCopies > 0} />
              <span className="rounded-[40px] border border-[var(--color-border)] px-[12px] py-[5px] text-[12px] leading-[1.45] font-medium text-[var(--color-muted)]">
                {book.genre}
              </span>
            </div>

            <div className="space-y-[6px]">
              <h1 className="font-serif text-[32px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[40px]">
                {book.title}
              </h1>
              <p className="text-[16px] leading-[1.55] font-medium text-[var(--color-muted)]">
                {book.author}
              </p>
            </div>

            <p className="text-[15px] leading-[1.65] text-[var(--color-text)]">
              {book.description}
            </p>

            <dl className="grid grid-cols-2 gap-x-[24px] gap-y-[16px] border-t border-[var(--color-border)] pt-[20px] sm:grid-cols-3">
              {metadataItems.map((item) => (
                <div key={item.label} className="space-y-[4px]">
                  <dt className="text-[12px] leading-[1.45] font-medium text-[var(--color-muted)]">
                    {item.label}
                  </dt>
                  <dd className="text-[15px] leading-[1.45] font-semibold text-[var(--color-text)]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </article>
      )}
    </div>
  )
}

export default BookDetailsSection
