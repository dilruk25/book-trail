import { Link, useNavigate } from 'react-router'
import Button from '../components/ui/Button.tsx'
import FeaturedBooksSection from '../features/home/components/FeaturedBooksSection.tsx'
import HeroSection from '../features/home/components/HeroSection.tsx'
import { LOAN_PERIOD_DAYS, MAX_ACTIVE_LOANS } from '../services/loanService.ts'
import { useAuthState } from '../stores/useAuthStore.ts'

const COMMUNITY_PROMISES = [
  {
    title: 'Free membership',
    description:
      'Borrow from a thoughtfully curated community library with zero subscription fees or late penalties.',
  },
  {
    title: `${LOAN_PERIOD_DAYS}-day reading pace`,
    description: `Keep up to ${MAX_ACTIVE_LOANS} active loans at a time and return each title whenever you finish.`,
  },
  {
    title: 'Shared shelf circulation',
    description:
      'Returned books return straight to live catalog availability so the next reader can pick them up.',
  },
] as const

const BORROWING_STEPS = [
  {
    step: '01',
    title: 'Explore the shelf',
    description:
      'Filter by genre, search by title, author, or ISBN, and check live copy availability.',
  },
  {
    step: '02',
    title: 'Borrow with one click',
    description: `Sign in to your free member account and borrow up to ${MAX_ACTIVE_LOANS} books for ${LOAN_PERIOD_DAYS} days.`,
  },
  {
    step: '03',
    title: 'Read and return',
    description:
      'Track due dates and return finished reads anytime from My loans or the book details page.',
  },
] as const

const HomePage = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthState()

  return (
    <div className="w-full">
      <HeroSection />

      <section
        aria-labelledby="community-promise-heading"
        className="w-full border-t border-[var(--color-border)] bg-[var(--color-surface)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[44px] md:gap-[28px] md:px-[40px] md:py-[60px] lg:px-[64px] xl:px-[96px]">
          <div className="flex flex-col gap-[8px]">
            <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
              Our community promise
            </p>
            <h2
              id="community-promise-heading"
              className="font-serif text-[28px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[36px]"
            >
              A calmer way to borrow and share.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-[20px] md:grid-cols-3 md:gap-[24px]">
            {COMMUNITY_PROMISES.map((item) => (
              <article
                key={item.title}
                className="flex flex-col gap-[10px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)] p-[24px]"
              >
                <h3 className="font-serif text-[20px] leading-[1.35] font-medium text-[var(--color-text)]">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[1.6] text-[var(--color-muted)]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FeaturedBooksSection />

      <section
        aria-labelledby="borrowing-steps-heading"
        className="w-full border-t border-[var(--color-border)] bg-[var(--color-surface)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[44px] md:gap-[28px] md:px-[40px] md:py-[60px] lg:px-[64px] xl:px-[96px]">
          <div className="flex flex-col gap-[8px]">
            <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
              How it works
            </p>
            <h2
              id="borrowing-steps-heading"
              className="font-serif text-[28px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[36px]"
            >
              Three quiet steps from shelf to reading chair.
            </h2>
          </div>

          <ol className="grid grid-cols-1 gap-[20px] md:grid-cols-3 md:gap-[24px]">
            {BORROWING_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col gap-[10px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)] p-[24px]"
              >
                <span className="font-serif text-[24px] leading-[1.2] font-normal text-[var(--color-accent)]">
                  {item.step}
                </span>
                <h3 className="font-serif text-[20px] leading-[1.35] font-medium text-[var(--color-text)]">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[1.6] text-[var(--color-muted)]">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="community-cta-heading"
        className="w-full border-t border-[var(--color-border)] bg-[var(--color-tint)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-[24px] px-[24px] py-[44px] md:px-[40px] md:py-[60px] lg:flex-row lg:items-center lg:px-[64px] xl:px-[96px]">
          <div className="flex max-w-[620px] flex-col gap-[10px]">
            <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
              {isAuthenticated ? 'Your reading trail' : 'Join the community'}
            </p>
            <h2
              id="community-cta-heading"
              className="font-serif text-[28px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[36px]"
            >
              {isAuthenticated && user
                ? `Your shelf is ready, ${user.name}.`
                : 'Ready to start your next chapter?'}
            </h2>
            <p className="text-[15px] leading-[1.6] text-[var(--color-muted)] md:text-[16px]">
              {isAuthenticated
                ? 'Review your active loans, return finished titles, or explore fresh arrivals in the catalog.'
                : 'Create a free member account to borrow books, keep track of due dates, and share stories.'}
            </p>
          </div>

          <div className="flex w-full flex-col gap-[12px] sm:w-auto sm:flex-row sm:items-center">
            {isAuthenticated ? (
              <>
                <Button onClick={() => navigate('/loans')} className="w-full sm:w-auto">
                  View my loans
                </Button>
                <Link
                  to="/books"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-surface)]/80 sm:w-auto"
                >
                  Explore books
                </Link>
              </>
            ) : (
              <>
                <Button onClick={() => navigate('/register')} className="w-full sm:w-auto">
                  Join the library
                </Button>
                <Link
                  to="/login"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-surface)]/80 sm:w-auto"
                >
                  Member log in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
