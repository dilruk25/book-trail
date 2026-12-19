import { Link } from 'react-router'

const NotFoundPage = () => {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="mx-auto flex w-full max-w-[640px] flex-col items-start gap-[16px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[28px] shadow-xs md:my-[24px] md:p-[40px]"
    >
      <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
        Error 404
      </p>

      <h1
        id="not-found-heading"
        className="font-serif text-[32px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[42px]"
      >
        404 - Page Not Found
      </h1>

      <p className="text-[15px] leading-[1.6] text-[var(--color-muted)] md:text-[16px]">
        This page seems to have wandered off the shelf. Check the address or follow one of the links
        below to get back to your reading trail.
      </p>

      <div className="flex w-full flex-col gap-[12px] pt-[8px] sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
        <Link
          to="/"
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[var(--color-accent)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-on-accent)] transition hover:opacity-95 sm:w-auto"
        >
          Back to home
        </Link>

        <Link
          to="/books"
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50 sm:w-auto"
        >
          Explore books
        </Link>
      </div>
    </section>
  )
}

export default NotFoundPage
