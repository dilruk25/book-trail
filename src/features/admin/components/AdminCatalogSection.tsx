import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import Badge from '../../../components/ui/Badge.tsx'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import FilterSelect, { type FilterSelectOption } from '../../../components/ui/FilterSelect.tsx'
import Pagination from '../../../components/ui/Pagination.tsx'
import SearchBox from '../../../components/ui/SearchBox.tsx'
import { filterBooks, getBookGenres } from '../../../services/bookService.ts'
import { getEffectiveAvailableCopies } from '../../../services/loanService.ts'
import { getPaginationTokens, paginateItems } from '../../../services/paginationService.ts'
import { scrollToTarget } from '../../../services/scrollService.ts'
import type { AvailabilityFilter, Book } from '../../../types/book.ts'
import type { LoanRecord } from '../../../types/loan.ts'

export interface AdminCatalogSectionProps {
  books: Book[]
  loans: LoanRecord[]
  isLoading: boolean
  isError: boolean
  errorMessage: string
  formSlot?: ReactNode
  onRetry: () => void
  onOpenCreate: () => void
  onOpenEdit: (book: Book) => void
  onRequestDelete: (book: Book) => void
}

type RatingFilter = 'all' | '4.5' | '4.0' | 'below-4.0'

const AVAILABILITY_OPTIONS: readonly FilterSelectOption<AvailabilityFilter>[] = [
  { value: 'all', label: 'Availability: All' },
  { value: 'available', label: 'Availability: Available' },
  { value: 'on-loan', label: 'Availability: On loan' },
]

const RATING_OPTIONS: readonly FilterSelectOption<RatingFilter>[] = [
  { value: 'all', label: 'Rating: All' },
  { value: '4.5', label: 'Rating: 4.5 & up' },
  { value: '4.0', label: 'Rating: 4.0 & up' },
  { value: 'below-4.0', label: 'Rating: Below 4.0' },
]

const ADMIN_CATALOG_PAGE_SIZE = 10

const ROW_GRID_CLASSES =
  'lg:grid lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_64px_170px_64px_auto] lg:items-center lg:gap-[16px]'

const AdminCatalogSection = ({
  books,
  loans,
  isLoading,
  isError,
  errorMessage,
  formSlot,
  onRetry,
  onOpenCreate,
  onOpenEdit,
  onRequestDelete,
}: AdminCatalogSectionProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [availability, setAvailability] = useState<AvailabilityFilter>('all')
  const [rating, setRating] = useState<RatingFilter>('all')
  const [currentPage, setCurrentPage] = useState(1)

  const genres = useMemo(() => getBookGenres(books), [books])
  const activeGenre = genres.includes(selectedGenre) ? selectedGenre : 'All'
  const genreOptions = useMemo(
    () =>
      genres.map((genre) => ({
        value: genre,
        label: genre === 'All' ? 'All genres' : genre,
      })),
    [genres],
  )

  const filteredBooks = useMemo(() => {
    const matched = filterBooks(books, {
      searchQuery,
      selectedGenre: activeGenre,
      availability: 'all',
    })

    return matched.filter((book) => {
      const effectiveAvailable = getEffectiveAvailableCopies(book, loans)
      const matchesAvailability =
        availability === 'all' ||
        (availability === 'available' ? effectiveAvailable > 0 : effectiveAvailable === 0)
      const matchesRating =
        rating === 'all' ||
        (rating === '4.5' && book.rating >= 4.5) ||
        (rating === '4.0' && book.rating >= 4.0) ||
        (rating === 'below-4.0' && book.rating < 4.0)

      return matchesAvailability && matchesRating
    })
  }, [books, loans, searchQuery, activeGenre, availability, rating])

  const paginatedCatalog = useMemo(
    () => paginateItems(filteredBooks, currentPage, ADMIN_CATALOG_PAGE_SIZE),
    [filteredBooks, currentPage],
  )
  const paginationTokens = useMemo(
    () => getPaginationTokens(paginatedCatalog.currentPage, paginatedCatalog.totalPages),
    [paginatedCatalog.currentPage, paginatedCatalog.totalPages],
  )

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleGenreChange = (genre: string) => {
    setSelectedGenre(genre)
    setCurrentPage(1)
  }

  const handleAvailabilityChange = (value: AvailabilityFilter) => {
    setAvailability(value)
    setCurrentPage(1)
  }

  const handleRatingChange = (value: RatingFilter) => {
    setRating(value)
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    if (page !== paginatedCatalog.currentPage) {
      scrollToTarget('admin-panel-catalog')
    }
  }

  const resetFilters = () => {
    setSearchQuery('')
    setSelectedGenre('All')
    setAvailability('all')
    setRating('all')
    setCurrentPage(1)
  }

  return (
    <>
      {formSlot}

      {isLoading ? (
        <Feedback variant="loading" title="Loading books…" message="Getting the catalog." />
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
      ) : books.length === 0 ? (
        <Feedback
          variant="empty"
          title="No books yet"
          message="No books yet. Add one to get started."
          action={
            <Button variant="primary" onClick={onOpenCreate}>
              + Add book
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-[20px]">
          <section
            aria-label="Search and filter catalog books"
            className="flex flex-col gap-[24px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px] md:p-[24px]"
          >
            <SearchBox
              id="admin-book-search-input"
              value={searchQuery}
              onChange={handleSearchChange}
              onSubmit={() => setCurrentPage(1)}
              placeholder="Search by title, author, or ISBN"
              ariaLabel="Search catalog books by title, author, or ISBN"
              submitLabel="Search"
            />

            <div className="flex flex-col gap-[16px] md:flex-row md:flex-wrap md:items-center">
              <FilterSelect
                label="Filter catalog by genre"
                value={activeGenre}
                options={genreOptions}
                onChange={handleGenreChange}
                className="md:min-w-[180px]"
              />

              <FilterSelect
                label="Filter catalog by availability"
                value={availability}
                options={AVAILABILITY_OPTIONS}
                onChange={handleAvailabilityChange}
              />

              <FilterSelect
                label="Filter catalog by rating"
                value={rating}
                options={RATING_OPTIONS}
                onChange={handleRatingChange}
              />
            </div>
          </section>

          <p className="text-[14px] leading-[1.55] text-[var(--color-muted)]">
            {filteredBooks.length > 0
              ? `Showing ${paginatedCatalog.startIndex}–${paginatedCatalog.endIndex} of ${filteredBooks.length.toLocaleString()} books`
              : `Showing 0 of ${books.length.toLocaleString()} books`}
          </p>

          {filteredBooks.length === 0 ? (
            <Feedback
              variant="empty"
              title="No matching books"
              message="No books match those filters."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="lg:overflow-hidden lg:rounded-[16px] lg:border lg:border-[var(--color-border)] lg:bg-[var(--color-surface)]">
                <div
                  aria-hidden="true"
                  className={`hidden border-b border-[var(--color-border)] bg-[var(--color-tint)]/50 px-[20px] py-[14px] text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase ${ROW_GRID_CLASSES}`}
                >
                  <span>Book</span>
                  <span>Genre</span>
                  <span>Year</span>
                  <span>Availability</span>
                  <span>Rating</span>
                  <span className="text-right">Actions</span>
                </div>

                <ul
                  aria-label="Book catalog inventory"
                  className="grid grid-cols-1 gap-[16px] md:grid-cols-2 lg:flex lg:flex-col lg:gap-0 lg:divide-y lg:divide-[var(--color-border)]"
                >
                  {paginatedCatalog.items.map((book) => {
                    const effectiveAvailable = getEffectiveAvailableCopies(book, loans)
                    return (
                      <li
                        key={book.id}
                        className={`flex flex-col gap-[12px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px] transition lg:rounded-none lg:border-0 lg:bg-transparent lg:px-[20px] lg:py-[16px] lg:hover:bg-[var(--color-tint)]/25 ${ROW_GRID_CLASSES}`}
                      >
                        <div className="min-w-0">
                          <h2 className="font-serif text-[19px] leading-[1.35] font-medium text-[var(--color-text)] lg:text-[17px]">
                            <Link
                              to={`/books/${book.id}`}
                              className="hover:text-[var(--color-accent)] hover:underline"
                            >
                              {book.title}
                            </Link>
                          </h2>
                          <p className="mt-[2px] text-[13px] text-[var(--color-muted)]">
                            {book.author} · {book.id}
                            {book.isbn ? ` · ${book.isbn}` : ''}
                          </p>
                        </div>

                        <p className="text-[14px] text-[var(--color-text)]">
                          <span className="font-medium text-[var(--color-muted)] lg:hidden">
                            Genre:{' '}
                          </span>
                          {book.genre}
                        </p>

                        <p className="text-[14px] text-[var(--color-muted)]">
                          <span className="font-medium lg:hidden">Year: </span>
                          {book.publishedYear}
                        </p>

                        <div className="flex flex-wrap items-center gap-[8px]">
                          <Badge available={effectiveAvailable > 0} />
                          <span className="text-[13px] text-[var(--color-muted)]">
                            {effectiveAvailable} / {book.totalCopies}
                          </span>
                        </div>

                        <p className="text-[14px] text-[var(--color-text)]">
                          ★ {book.rating.toFixed(1)}
                        </p>

                        <div className="flex gap-[8px] pt-[4px] lg:justify-end lg:pt-0">
                          <Button
                            variant="secondary"
                            aria-label={`Edit ${book.title}`}
                            onClick={() => onOpenEdit(book)}
                            className="flex-1 px-[14px] py-[10px] lg:flex-initial"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="secondary"
                            aria-label={`Delete ${book.title}`}
                            onClick={() => onRequestDelete(book)}
                            className="flex-1 px-[14px] py-[10px] lg:flex-initial"
                          >
                            Delete
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <Pagination
                currentPage={paginatedCatalog.currentPage}
                totalPages={paginatedCatalog.totalPages}
                tokens={paginationTokens}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      )}
    </>
  )
}

export default AdminCatalogSection
