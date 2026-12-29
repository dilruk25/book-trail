import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import FilterSelect, { type FilterSelectOption } from '../../../components/ui/FilterSelect.tsx'
import SearchBox from '../../../components/ui/SearchBox.tsx'
import { AVAILABILITY_FILTER_OPTIONS } from '../../../services/bookService.ts'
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

const SORT_OPTIONS: readonly FilterSelectOption<BookSortOption>[] = [
  { value: 'recommended', label: 'Sort: Recommended' },
  { value: 'title-asc', label: 'Sort: Title (A–Z)' },
  { value: 'rating-desc', label: 'Sort: Highest rated' },
  { value: 'newest', label: 'Sort: Newest' },
]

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
  const navigate = useNavigate()
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const state = location.state as Record<string, unknown> | null
    if (state && typeof state === 'object' && state.focusSearch === true) {
      searchInputRef.current?.focus()
      const nextState = { ...state }
      delete nextState.focusSearch
      navigate(`${location.pathname}${location.search}${location.hash}`, {
        replace: true,
        state: Object.keys(nextState).length > 0 ? nextState : null,
      })
    }
  }, [location.hash, location.pathname, location.search, location.state, navigate])

  const handleSearchSubmit = () => {
    if (onPageReset) {
      onPageReset()
      return
    }
    onSearchChange(searchQuery)
  }

  const genreOptions = genres.map((genre) => ({
    value: genre,
    label: genre === 'All' ? 'All genres' : genre,
  }))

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
          <FilterSelect
            label="Filter by genre"
            value={selectedGenre}
            options={genreOptions}
            onChange={onGenreChange}
            className="md:min-w-[180px]"
          />

          <FilterSelect
            label="Filter by availability"
            value={availability}
            options={AVAILABILITY_FILTER_OPTIONS}
            onChange={onAvailabilityChange}
          />

          <FilterSelect
            label="Sort books"
            value={sortBy}
            options={SORT_OPTIONS}
            onChange={onSortChange}
          />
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
