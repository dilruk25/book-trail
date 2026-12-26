import { useEffect, useId, useRef } from 'react'
import { useLocation } from 'react-router'
import chevronGlyph from '../../../assets/icons/chevron-glyph.svg'
import SearchBox from '../../../components/ui/SearchBox.tsx'
import type { AvailabilityFilter, BookSortOption } from '../../../types/book.ts'

export interface BookFiltersBarProps {
  searchQuery: string
  selectedGenre: string
  availability: AvailabilityFilter
  sortBy: BookSortOption
  genres: string[]
  onSearchChange: (query: string) => void
  onGenreChange: (genre: string) => void
  onAvailabilityChange: (availability: AvailabilityFilter) => void
  onSortChange: (sortBy: BookSortOption) => void
  onPageReset?: () => void
}

const SELECT_CLASS_NAME =
  'min-h-[48px] w-full cursor-pointer appearance-none rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] py-[12px] pr-[44px] pl-[12px] text-[14px] leading-[1.55] font-medium text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none md:w-auto'

const BookFiltersBar = ({
  searchQuery,
  selectedGenre,
  availability,
  sortBy,
  genres,
  onSearchChange,
  onGenreChange,
  onAvailabilityChange,
  onSortChange,
  onPageReset,
}: BookFiltersBarProps) => {
  const location = useLocation()
  const searchInputRef = useRef<HTMLInputElement>(null)
  const genreSelectId = useId()
  const availabilitySelectId = useId()
  const sortSelectId = useId()

  useEffect(() => {
    const state = location.state as { focusSearch?: boolean } | null
    if (state?.focusSearch) {
      searchInputRef.current?.focus()
    }
  }, [location.state])

  const handleSearchSubmit = () => {
    if (onPageReset) {
      onPageReset()
      return
    }
    onSearchChange(searchQuery)
  }

  return (
    <section
      aria-label="Search and filter books"
      className="w-full border-y border-[var(--color-border)] bg-[var(--color-surface)]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[28px] md:gap-[28px] md:px-[40px] lg:px-[64px] xl:px-[96px]">
        <SearchBox
          inputRef={searchInputRef}
          value={searchQuery}
          onChange={onSearchChange}
          onSubmit={handleSearchSubmit}
        />

        <div className="flex flex-col gap-[20px] md:flex-row md:flex-wrap md:items-center md:gap-[16px]">
          <div className="relative w-full md:w-auto">
            <label htmlFor={genreSelectId} className="sr-only">
              Filter by genre
            </label>
            <select
              id={genreSelectId}
              value={selectedGenre}
              onChange={(e) => onGenreChange(e.target.value)}
              className={`${SELECT_CLASS_NAME} md:min-w-[180px]`}
            >
              {genres.map((genre) => (
                <option key={genre} value={genre}>
                  {genre === 'All' ? 'All genres' : genre}
                </option>
              ))}
            </select>
            <img
              src={chevronGlyph}
              alt=""
              width={24}
              height={24}
              className="icon-adaptive pointer-events-none absolute top-1/2 right-[12px] size-6 -translate-y-1/2"
            />
          </div>

          <div className="relative w-full md:w-auto">
            <label htmlFor={availabilitySelectId} className="sr-only">
              Filter by availability
            </label>
            <select
              id={availabilitySelectId}
              value={availability}
              onChange={(e) => onAvailabilityChange(e.target.value as AvailabilityFilter)}
              className={SELECT_CLASS_NAME}
            >
              <option value="all">Availability: All</option>
              <option value="available">Availability: Available</option>
              <option value="on-loan">Availability: On loan</option>
            </select>
            <img
              src={chevronGlyph}
              alt=""
              width={24}
              height={24}
              className="icon-adaptive pointer-events-none absolute top-1/2 right-[12px] size-6 -translate-y-1/2"
            />
          </div>

          <div className="relative w-full md:w-auto">
            <label htmlFor={sortSelectId} className="sr-only">
              Sort books
            </label>
            <select
              id={sortSelectId}
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as BookSortOption)}
              className={SELECT_CLASS_NAME}
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="title-asc">Sort: Title (A–Z)</option>
              <option value="rating-desc">Sort: Highest rated</option>
              <option value="newest">Sort: Newest</option>
            </select>
            <img
              src={chevronGlyph}
              alt=""
              width={24}
              height={24}
              className="icon-adaptive pointer-events-none absolute top-1/2 right-[12px] size-6 -translate-y-1/2"
            />
          </div>
        </div>

        <div
          role="group"
          aria-label="Genre quick filters"
          className="flex flex-wrap content-start items-start gap-[8px] md:min-h-[100px] md:gap-[12px]"
        >
          {genres.map((genre) => {
            const isActive = selectedGenre === genre
            return (
              <button
                key={genre}
                type="button"
                aria-pressed={isActive}
                onClick={() => onGenreChange(genre)}
                className={
                  isActive
                    ? 'min-h-[44px] cursor-pointer rounded-[40px] bg-[var(--color-accent)] px-[16px] py-[10px] text-[13px] leading-[1.55] font-medium text-[var(--color-on-accent)] transition'
                    : 'min-h-[44px] cursor-pointer rounded-[40px] bg-[var(--color-tint)] px-[16px] py-[10px] text-[13px] leading-[1.55] font-medium text-[var(--color-accent)] transition hover:opacity-90'
                }
              >
                {genre === 'All' ? 'All books' : genre}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default BookFiltersBar
