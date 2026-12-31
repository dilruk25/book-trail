import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import carouselImage1Dark from '../../../assets/carousel-image-1-dark.svg'
import carouselImage1 from '../../../assets/carousel-image-1.svg'
import SearchBox from '../../../components/ui/SearchBox.tsx'
import { LOAN_PERIOD_DAYS, MAX_ACTIVE_LOANS } from '../../../services/loanService.ts'
import { useBookStore } from '../../../stores/useBookStore.ts'
import { useThemeStore } from '../../../stores/useThemeStore.ts'

const POPULAR_GENRES = ['Fiction', 'Self-help', 'Mystery'] as const
const HERO_IMAGE_ALT =
  'Three featured books with a librarian note reading: A good book changes everything.'
const HERO_IMAGE_CLASS_NAME = 'h-auto w-full max-w-[460px] object-contain lg:max-w-[560px]'

const HeroSection = () => {
  const navigate = useNavigate()
  const [searchDraft, setSearchDraft] = useState('')
  const theme = useThemeStore((state) => state.theme)
  const setSearchQuery = useBookStore((state) => state.setSearchQuery)
  const setSelectedGenre = useBookStore((state) => state.setSelectedGenre)
  const resetFilters = useBookStore((state) => state.resetFilters)

  const handleHeroSearchSubmit = () => {
    resetFilters()
    setSearchQuery(searchDraft)
    navigate('/books')
  }

  const handleGenreSelect = (genre: string) => {
    resetFilters()
    setSelectedGenre(genre)
  }

  return (
    <section aria-labelledby="hero-heading" className="w-full bg-[var(--color-background)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[36px] px-[24px] py-[40px] md:px-[40px] md:py-[52px] lg:flex-row lg:justify-between lg:gap-[48px] lg:px-[64px] xl:px-[96px] xl:py-[64px]">
        <div className="flex w-full min-w-0 flex-col items-start gap-[18px] lg:flex-1">
          <p className="text-[13px] leading-[1.45] font-medium text-[var(--color-accent)]">
            Community book lending
          </p>

          <h1
            id="hero-heading"
            className="font-serif text-[38px] leading-[1.14] font-normal text-[var(--color-text)] md:text-[52px] xl:text-[60px]"
          >
            Good books.
            <br />
            Great company.
          </h1>

          <p className="max-w-[520px] text-[16px] leading-[1.6] text-[var(--color-muted)] md:text-[18px]">
            Browse the collection, check availability, and borrow books online.
          </p>

          <div className="w-full max-w-[607px] pt-[6px]">
            <SearchBox
              id="hero-book-search-input"
              value={searchDraft}
              onChange={setSearchDraft}
              onSubmit={handleHeroSearchSubmit}
              placeholder="Search title, author, or ISBN"
              ariaLabel="Search books by title, author, or ISBN"
              submitLabel="Find a book"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-[14px] gap-y-[4px]">
            <span className="text-[13px] leading-[1.45] text-[var(--color-muted)]">Popular:</span>
            {POPULAR_GENRES.map((genre) => (
              <Link
                key={genre}
                to="/books"
                onClick={() => handleGenreSelect(genre)}
                className="inline-flex min-h-[44px] items-center px-[4px] text-[13px] leading-[1.45] font-medium text-[var(--color-accent)] hover:underline"
              >
                {genre}
              </Link>
            ))}
          </div>

          <p className="flex flex-wrap items-center gap-x-[12px] gap-y-[4px] text-[13px] leading-[1.5] text-[var(--color-muted)]">
            <span>Free membership</span>
            <span aria-hidden="true">·</span>
            <span>Up to {MAX_ACTIVE_LOANS} active loans</span>
            <span aria-hidden="true">·</span>
            <span>{LOAN_PERIOD_DAYS}-day borrowing window</span>
          </p>
        </div>

        <div className="flex w-full justify-center lg:flex-1 lg:justify-end">
          <img
            src={carouselImage1}
            alt={HERO_IMAGE_ALT}
            width={602}
            height={520}
            hidden={theme === 'dark'}
            fetchPriority={theme === 'light' ? 'high' : 'low'}
            decoding="async"
            className={`${HERO_IMAGE_CLASS_NAME}${theme === 'dark' ? 'hidden' : ''}`}
          />
          <img
            src={carouselImage1Dark}
            alt={HERO_IMAGE_ALT}
            width={602}
            height={520}
            hidden={theme !== 'dark'}
            fetchPriority={theme === 'dark' ? 'high' : 'low'}
            decoding="async"
            className={`${HERO_IMAGE_CLASS_NAME}${theme !== 'dark' ? 'hidden' : ''}`}
          />
        </div>
      </div>
    </section>
  )
}

export default HeroSection
