import bookGlyph from '../../assets/icons/book-glyph.svg'
import { useAuthStore } from '../../stores/useAuthStore.ts'
import { useBookStore } from '../../stores/useBookStore.ts'
import ScrollLink from '../ui/ScrollLink.tsx'

const LIBRARY_TIME_ZONE = 'Asia/Colombo'
const OPEN_MINUTES = 9 * 60
const CLOSE_MINUTES = 18 * 60
const LIBRARY_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=123+Galle+Road+Colombo+03+Sri+Lanka'

const COLOMBO_CLOCK_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: LIBRARY_TIME_ZONE,
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const isLibraryDeskOpen = (date: Date = new Date()): boolean => {
  const parts = COLOMBO_CLOCK_FORMATTER.formatToParts(date)
  const weekday = parts.find((part) => part.type === 'weekday')?.value
  if (!weekday || weekday === 'Sun') {
    return false
  }
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '0')
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '0')
  const minutes = hour * 60 + minute
  return minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES
}

const LINK_CLASS_NAME =
  'inline-flex min-h-[44px] items-center text-[13px] leading-[1.45] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:underline md:min-h-[32px]'

const Footer = () => {
  const isAuthenticated = useAuthStore((state) => Boolean(state.user && state.token))
  const isAdmin = useAuthStore((state) =>
    Boolean(state.user && state.token && state.user.role === 'admin'),
  )
  const resetFilters = useBookStore((state) => state.resetFilters)
  const isOpenNow = isLibraryDeskOpen()

  return (
    <div className="w-full border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[28px] px-[24px] pt-[36px] pb-[20px] md:gap-[32px] md:px-[40px] md:pt-[44px] md:pb-[24px] lg:px-[64px] xl:px-[96px]">
        <div className="grid grid-cols-2 gap-x-[24px] gap-y-[28px] sm:grid-cols-3 sm:gap-x-[32px] lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:items-start lg:gap-x-[36px] xl:gap-x-[48px]">
          <div className="col-span-2 flex min-w-0 flex-col gap-[6px] sm:col-span-3 lg:col-span-1">
            <ScrollLink
              to="/"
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
            </ScrollLink>
            <p className="text-[14px] leading-[1.45] text-[var(--color-muted)]">
              Good books. Great company.
            </p>
          </div>

          <div className="col-span-1 flex min-w-0 flex-col">
            <h2 className="mb-[8px] font-sans text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase md:mb-[14px]">
              Discover
            </h2>
            <div className="flex flex-col md:gap-[4px]">
              <ScrollLink to="/books" onClick={resetFilters} className={LINK_CLASS_NAME}>
                Explore books
              </ScrollLink>
              <ScrollLink to="/about" className={LINK_CLASS_NAME}>
                About BookTrail
              </ScrollLink>
            </div>
          </div>

          <div className="col-span-1 flex min-w-0 flex-col">
            <h2 className="mb-[8px] font-sans text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase md:mb-[14px]">
              {isAdmin ? 'Admin' : 'Your library'}
            </h2>
            <div className="flex flex-col md:gap-[4px]">
              {isAdmin ? (
                <>
                  <ScrollLink to="/admin/dashboard" className={LINK_CLASS_NAME}>
                    Overview
                  </ScrollLink>
                  <ScrollLink to="/admin/dashboard?tab=catalog" className={LINK_CLASS_NAME}>
                    Catalog
                  </ScrollLink>
                  <ScrollLink to="/admin/dashboard?tab=members" className={LINK_CLASS_NAME}>
                    Members
                  </ScrollLink>
                </>
              ) : (
                <>
                  <ScrollLink to="/loans" className={LINK_CLASS_NAME}>
                    My loans
                  </ScrollLink>
                  {!isAuthenticated && (
                    <ScrollLink to="/register" className={LINK_CLASS_NAME}>
                      Become a member
                    </ScrollLink>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="col-span-2 flex min-w-0 flex-col sm:col-span-1">
            <h2 className="mb-[8px] font-sans text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase md:mb-[14px]">
              Contact Us
            </h2>
            <div className="flex flex-col">
              <h3 className="text-[13px] leading-[1.45] font-semibold text-[var(--color-text)]">
                Email Us
              </h3>
              <a
                href="mailto:hello@booktrail.org"
                className="inline-flex min-h-[44px] items-center text-[13px] leading-[1.45] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:underline md:min-h-[32px]"
              >
                hello@booktrail.org
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[var(--color-border)] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-tint)]/55 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="flex flex-col gap-[8px] p-[20px] sm:p-[24px]">
            <div className="flex items-center justify-between gap-[12px]">
              <h2 className="font-sans text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
                Opening Hours
              </h2>
              <span
                className={[
                  'inline-flex items-center rounded-[40px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[10px] py-[4px] text-[12px] leading-[1.45] font-medium whitespace-nowrap',
                  isOpenNow ? 'text-[var(--color-accent)]' : 'text-[var(--color-muted)]',
                ].join(' ')}
              >
                {isOpenNow ? '● Open now' : '● Closed'}
              </span>
            </div>
            <div className="flex flex-col gap-[2px] text-[13px] leading-[1.5] text-[var(--color-muted)] lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-[8px]">
              <p>Monday – Saturday</p>
              <span aria-hidden="true" className="hidden lg:inline">
                ·
              </span>
              <p>9:00 AM – 6:00 PM</p>
            </div>
          </div>

          <div className="flex flex-col gap-[6px] p-[20px] sm:p-[24px]">
            <h2 className="font-sans text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
              Visit Us
            </h2>
            <address className="not-italic">
              <a
                href={LIBRARY_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] flex-col justify-center gap-[2px] text-[13px] leading-[1.5] text-[var(--color-muted)] hover:text-[var(--color-accent)] md:min-h-[32px] lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-[10px]"
              >
                <span>123, Galle Road, Colombo 03, Sri Lanka</span>
                <span className="text-[12px] font-medium whitespace-nowrap text-[var(--color-accent)] group-hover:underline">
                  View on map →
                </span>
              </a>
            </address>
          </div>
        </div>

        <div className="border-t border-[var(--color-border)] pt-[18px] text-center">
          <p className="text-[12px] leading-[1.45] text-[var(--color-muted)]">© 2026 BookTrail</p>
        </div>
      </div>
    </div>
  )
}

export default Footer
