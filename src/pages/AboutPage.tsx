import { Link } from 'react-router'
import { LOAN_PERIOD_DAYS, MAX_ACTIVE_LOANS } from '../services/loanService.ts'
import { useAuthState } from '../stores/useAuthStore.ts'

const AboutPage = () => {
  const { isAuthenticated } = useAuthState()

  return (
    <section
      aria-labelledby="about-heading"
      className="mx-auto flex w-full max-w-[840px] flex-col gap-[24px] py-[16px] md:py-[24px]"
    >
      <div className="flex flex-col gap-[16px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[28px] shadow-xs md:p-[40px]">
        <h1
          id="about-heading"
          className="font-serif text-[32px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[42px]"
        >
          About BookTrail
        </h1>

        <p className="text-[16px] leading-[1.6] text-[var(--color-muted)]">
          BookTrail is a community book-lending app for browsing books, checking copy availability,
          and tracking active loans.
        </p>

        <dl className="grid grid-cols-1 gap-[16px] border-y border-[var(--color-border)] py-[20px] sm:grid-cols-3">
          <div className="flex flex-col gap-[4px]">
            <dt className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-accent)] uppercase">
              Active loan limit
            </dt>
            <dd className="font-serif text-[22px] font-normal text-[var(--color-text)]">
              Up to {MAX_ACTIVE_LOANS} books
            </dd>
          </div>
          <div className="flex flex-col gap-[4px]">
            <dt className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-accent)] uppercase">
              Borrowing period
            </dt>
            <dd className="font-serif text-[22px] font-normal text-[var(--color-text)]">
              {LOAN_PERIOD_DAYS} days
            </dd>
          </div>
          <div className="flex flex-col gap-[4px]">
            <dt className="text-[12px] font-semibold tracking-[0.06em] text-[var(--color-accent)] uppercase">
              Membership
            </dt>
            <dd className="font-serif text-[22px] font-normal text-[var(--color-text)]">
              Free · No fees
            </dd>
          </div>
        </dl>

        <p className="rounded-[10px] border border-[var(--color-demo-border)] bg-[var(--color-demo-bg)] px-[14px] py-[10px] text-[14px] leading-[1.6] font-medium text-[var(--color-demo-text)]">
          BookTrail runs as a client-side coursework demonstration using static JSON catalog seed
          data and in-memory loan and session state.
        </p>

        <p className="text-[14px] leading-[1.6] text-[var(--color-muted)]">
          Book cover images are sourced from{' '}
          <a
            href="https://openlibrary.org/dev/docs/api/covers"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--color-accent)] underline hover:opacity-85"
          >
            Open Library Covers API
          </a>
          .
        </p>

        <div className="flex w-full flex-col gap-[12px] pt-[4px] sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <Link
            to="/books"
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[var(--color-accent)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-on-accent)] transition hover:opacity-95 sm:w-auto"
          >
            Explore books →
          </Link>
          <Link
            to={isAuthenticated ? '/loans' : '/register'}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50 sm:w-auto"
          >
            {isAuthenticated ? 'View my loans' : 'Join the library'}
          </Link>
        </div>
      </div>
    </section>
  )
}

export default AboutPage
