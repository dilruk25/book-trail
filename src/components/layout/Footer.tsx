import { Link } from 'react-router'
import bookGlyph from '../../assets/icons/book-glyph.svg'

const OPEN_MINUTES = 9 * 60
const CLOSE_MINUTES = 18 * 60

const isLibraryDeskOpen = (date: Date = new Date()): boolean => {
  const day = date.getDay()
  if (day < 1 || day > 6) {
    return false
  }
  const minutes = date.getHours() * 60 + date.getMinutes()
  return minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES
}

const Footer = () => {
  const isOpenNow = isLibraryDeskOpen()

  const handleBrandClick = () => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <div className="w-full border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[32px] px-[24px] py-[48px] md:px-[40px] lg:px-[64px] xl:px-[96px]">
        <div className="grid grid-cols-1 gap-[28px] sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto] lg:items-start lg:gap-x-[48px] xl:gap-x-[64px]">
          <div className="flex min-w-0 flex-col gap-[12px]">
            <Link
              to="/"
              onClick={handleBrandClick}
              className="inline-flex min-h-[44px] items-center gap-[10px] self-start rounded-[4px] transition hover:opacity-85"
            >
              <img
                src={bookGlyph}
                alt=""
                width={24}
                height={24}
                className="icon-adaptive size-6 shrink-0"
              />
              <span className="font-serif text-[28px] leading-[1.45] font-normal text-[var(--color-accent)]">
                BookTrail
              </span>
            </Link>
            <p className="text-[14px] leading-[1.45] text-[var(--color-muted)]">
              Stories worth sharing. A community worth joining.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-[4px]">
            <h2 className="pb-[8px] text-[14px] leading-[1.45] font-semibold text-[var(--color-text)]">
              Discover
            </h2>
            <Link
              to="/books"
              className="inline-flex min-h-[44px] items-center text-[13px] leading-[1.45] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:underline"
            >
              Explore books
            </Link>
            <Link
              to="/about"
              className="inline-flex min-h-[44px] items-center text-[13px] leading-[1.45] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:underline"
            >
              About BookTrail
            </Link>
          </div>

          <div className="flex shrink-0 flex-col gap-[4px]">
            <h2 className="pb-[8px] text-[14px] leading-[1.45] font-semibold text-[var(--color-text)]">
              Your library
            </h2>
            <Link
              to="/loans"
              className="inline-flex min-h-[44px] items-center text-[13px] leading-[1.45] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:underline"
            >
              My loans
            </Link>
            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center text-[13px] leading-[1.45] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:underline"
            >
              Become a member
            </Link>
          </div>

          <div className="flex shrink-0 flex-col gap-[4px]">
            <h2 className="pb-[8px] text-[14px] leading-[1.45] font-semibold text-[var(--color-text)]">
              Contact Us
            </h2>

            <div className="flex flex-col gap-[12px] pt-[8px]">
              <div className="flex flex-col">
                <h3 className="text-[13px] leading-[1.45] font-semibold text-[var(--color-text)]">
                  Email Us
                </h3>
                <a
                  href="mailto:hello@booktrail.org"
                  className="inline-flex min-h-[44px] items-center text-[13px] leading-[1.45] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:underline"
                >
                  hello@booktrail.org
                </a>
              </div>

              <div className="flex flex-col items-start gap-[8px]">
                <h3 className="text-[13px] leading-[1.45] font-semibold text-[var(--color-text)]">
                  Opening Hours
                </h3>
                <p className="text-[13px] leading-[1.45] text-[var(--color-muted)]">
                  Monday – Saturday
                </p>
                <div className="flex flex-col items-start gap-[6px]">
                  <p className="text-[13px] leading-[1.45] text-[var(--color-muted)]">
                    9:00 AM – 6:00 PM
                  </p>
                  <span
                    className={[
                      'inline-flex items-center rounded-[40px] px-[10px] py-[4px] text-[12px] leading-[1.45] font-medium whitespace-nowrap',
                      isOpenNow
                        ? 'bg-[var(--color-tint)] text-[var(--color-accent)]'
                        : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)]',
                    ].join(' ')}
                  >
                    {isOpenNow ? '● Open now' : '● Closed'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--color-border)] pt-[24px] text-center">
          <p className="text-[12px] leading-[1.45] text-[var(--color-muted)]">© 2026 BookTrail</p>
        </div>
      </div>
    </div>
  )
}

export default Footer
