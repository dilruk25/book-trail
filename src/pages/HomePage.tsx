import { Link, useNavigate } from 'react-router'
import Button from '../components/ui/Button.tsx'
import FeaturedBooksSection from '../features/home/components/FeaturedBooksSection.tsx'
import HeroSection from '../features/home/components/HeroSection.tsx'
import { LOAN_PERIOD_DAYS, MAX_ACTIVE_LOANS } from '../services/loanService.ts'
import { useAuthState } from '../stores/useAuthStore.ts'
import { useBookStore } from '../stores/useBookStore.ts'

const BROWSE_GENRES = ['Fiction', 'Mystery', 'Self-help', 'History', 'Children'] as const

const BORROWING_STEPS = [
  {
    step: '1.',
    title: 'Pick a book',
    description: 'Search by title, author, or genre and check live copy availability.',
  },
  {
    step: '2.',
    title: `Borrow for ${LOAN_PERIOD_DAYS} days`,
    description: `Sign in and borrow up to ${MAX_ACTIVE_LOANS} books at a time with one click.`,
  },
  {
    step: '3.',
    title: 'Return anytime',
    description: 'Manage active loans and return books from My loans with no late fees.',
  },
] as const

const HomePage = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthState()
  const setSelectedGenre = useBookStore((state) => state.setSelectedGenre)
  const resetFilters = useBookStore((state) => state.resetFilters)

  const handleGenreSelect = (genre: string) => {
    resetFilters()
    setSelectedGenre(genre)
  }

  return (
    <div className="w-full">
      <HeroSection />

      <section
        aria-labelledby="browse-genre-heading"
        className="w-full bg-[var(--color-background)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[20px] px-[24px] pb-[20px] md:px-[40px] lg:px-[64px] xl:px-[96px]">
          <div className="flex flex-col gap-[10px] border-t border-[var(--color-border)] pt-[32px] sm:flex-row sm:items-center sm:justify-between">
            <h2
              id="browse-genre-heading"
              className="font-serif text-[26px] leading-[1.25] font-normal text-[var(--color-text)] md:text-[28px]"
            >
              Browse by genre
            </h2>

            <Link
              to="/books"
              onClick={resetFilters}
              className="inline-flex min-h-[44px] items-center self-start text-[14px] leading-[1.45] font-medium text-[var(--color-accent)] hover:underline sm:self-auto"
            >
              Explore all books →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-5 lg:gap-[16px]">
            {BROWSE_GENRES.map((genre) => (
              <Link
                key={genre}
                to="/books"
                onClick={() => handleGenreSelect(genre)}
                className="flex min-h-[60px] items-center justify-between rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[18px] py-[14px] text-[14px] font-medium text-[var(--color-text)] transition hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                <span>{genre}</span>
                <span aria-hidden="true" className="text-[var(--color-muted)]">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FeaturedBooksSection />

      <section
        aria-labelledby="borrowing-steps-heading"
        className="w-full border-y border-[var(--color-border)] bg-[var(--color-tint)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[44px] md:px-[40px] md:py-[52px] lg:px-[64px] xl:px-[96px]">
          <h2
            id="borrowing-steps-heading"
            className="font-serif text-[28px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[34px]"
          >
            How borrowing works
          </h2>

          <ol className="grid grid-cols-1 gap-[24px] md:grid-cols-3 lg:gap-[36px]">
            {BORROWING_STEPS.map((item) => (
              <li key={item.title} className="flex items-start gap-[12px]">
                <span className="shrink-0 font-serif text-[22px] leading-[1.3] font-normal text-[var(--color-accent)]">
                  {item.step}
                </span>
                <div className="flex flex-col gap-[6px]">
                  <h3 className="text-[18px] leading-[1.35] font-medium text-[var(--color-text)]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[1.55] text-[var(--color-muted)]">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="membership-cta-heading"
        className="w-full bg-[var(--color-accent)] text-[var(--color-on-accent)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-[24px] px-[24px] py-[44px] md:px-[40px] md:py-[52px] lg:flex-row lg:items-center lg:px-[64px] xl:px-[96px]">
          <div className="flex max-w-[640px] flex-col gap-[8px]">
            <h2
              id="membership-cta-heading"
              className="font-serif text-[28px] leading-[1.2] font-normal text-[var(--color-on-accent)] md:text-[38px]"
            >
              {isAuthenticated ? 'Pick up where you left off.' : 'Start your reading trail.'}
            </h2>
            <p className="text-[15px] leading-[1.55] text-[var(--color-on-accent)]/90 md:text-[16px]">
              {isAuthenticated
                ? 'Check your active loans, due dates, and borrowing history.'
                : `Create a free member account to borrow up to ${MAX_ACTIVE_LOANS} books at a time.`}
            </p>
          </div>

          <Button
            variant="secondary"
            onClick={() => navigate(isAuthenticated ? '/loans' : '/register')}
            className="w-full shrink-0 sm:w-auto"
          >
            {isAuthenticated ? 'View my loans' : 'Become a member'}
          </Button>
        </div>
      </section>
    </div>
  )
}

export default HomePage
