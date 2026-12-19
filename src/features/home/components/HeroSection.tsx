import { Link, useNavigate } from 'react-router'
import carouselImage1 from '../../../assets/carousel-image-1.svg'
import Button from '../../../components/ui/Button.tsx'
import { useAuthState } from '../../../stores/useAuthStore.ts'
import { useBookStore } from '../../../stores/useBookStore.ts'

const POPULAR_GENRES = ['Fiction', 'Self-help', 'Mystery', 'Fantasy'] as const

const HeroSection = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthState()
  const setSelectedGenre = useBookStore((state) => state.setSelectedGenre)
  const resetFilters = useBookStore((state) => state.resetFilters)

  const handleGenreSelect = (genre: string) => {
    resetFilters()
    setSelectedGenre(genre)
  }

  return (
    <section aria-labelledby="hero-heading" className="w-full bg-[var(--color-background)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[36px] px-[24px] py-[40px] md:px-[40px] md:py-[56px] lg:flex-row lg:justify-between lg:gap-[48px] lg:px-[64px] xl:px-[96px] xl:py-[72px]">
        <div className="flex w-full min-w-0 flex-col items-start gap-[20px] lg:flex-1">
          <p className="text-[12px] leading-[1.55] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
            Your next chapter starts here
          </p>

          <h1
            id="hero-heading"
            className="font-serif text-[36px] leading-[1.15] font-normal text-[var(--color-text)] md:text-[48px] lg:text-[56px]"
          >
            Good books.
            <br />
            Great company.
          </h1>

          <p className="max-w-[540px] text-[16px] leading-[1.6] text-[var(--color-muted)] md:text-[18px]">
            Discover stories you’ll love, borrow at your own pace, and make room for a little
            wonder.
          </p>

          <div className="flex w-full flex-col gap-[12px] pt-[4px] sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <Button onClick={() => navigate('/books')} className="w-full sm:w-auto">
              Explore books →
            </Button>

            {isAuthenticated ? (
              <Button
                variant="secondary"
                onClick={() => navigate('/loans')}
                className="w-full sm:w-auto"
              >
                View my loans
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => navigate('/register')}
                className="w-full sm:w-auto"
              >
                Join the library
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-[8px] pt-[4px]">
            <span className="text-[13px] leading-[1.45] font-medium text-[var(--color-muted)]">
              Popular genres:
            </span>
            {POPULAR_GENRES.map((genre) => (
              <Link
                key={genre}
                to="/books"
                onClick={() => handleGenreSelect(genre)}
                className="inline-flex min-h-[44px] items-center rounded-[40px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[16px] py-[8px] text-[13px] leading-[1.4] font-medium text-[var(--color-text)] transition hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                {genre}
              </Link>
            ))}
          </div>

          <p className="flex flex-wrap items-center gap-x-[12px] gap-y-[4px] text-[13px] leading-[1.5] text-[var(--color-muted)]">
            <span>Free membership</span>
            <span aria-hidden="true">·</span>
            <span>No late fees</span>
            <span aria-hidden="true">·</span>
            <span>Everyone welcome</span>
          </p>
        </div>

        <div className="flex w-full justify-center lg:flex-1 lg:justify-end">
          <img
            src={carouselImage1}
            alt="Readers browsing books in the BookTrail community library"
            className="h-auto w-full max-w-[440px] object-contain lg:max-w-[520px]"
          />
        </div>
      </div>
    </section>
  )
}

export default HeroSection
