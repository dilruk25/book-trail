import { Link } from 'react-router'

const Footer = () => {
  return (
    <div className="w-full border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[32px] px-[24px] py-[48px] lg:px-[64px] xl:px-[96px]">
        <div className="flex flex-col gap-[28px] lg:flex-row lg:items-start lg:gap-[64px]">
          <div className="flex flex-1 flex-col gap-[12px]">
            <p className="font-serif text-[28px] leading-[1.45] font-normal text-[var(--color-accent)]">
              BookTrail
            </p>
            <p className="text-[14px] leading-[1.45] text-[var(--color-muted)]">
              Stories worth sharing. A community worth joining.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-[4px]">
            <h3 className="pb-[8px] text-[14px] leading-[1.45] font-semibold text-[var(--color-text)]">
              Discover
            </h3>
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
            <h3 className="pb-[8px] text-[14px] leading-[1.45] font-semibold text-[var(--color-text)]">
              Your library
            </h3>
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

          <div className="flex shrink-0 flex-col gap-[12px]">
            <h3 className="text-[14px] leading-[1.45] font-semibold text-[var(--color-text)]">
              Get in touch
            </h3>
            <p className="text-[13px] leading-[1.45] text-[var(--color-muted)]">
              hello@booktrail.org
            </p>
            <p className="text-[13px] leading-[1.45] text-[var(--color-muted)]">
              Mon–Sat · 9am–6pm
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[12px] leading-[1.45] text-[var(--color-muted)]">
          <span>© 2026 BookTrail. Read, return, repeat.</span>
          <div className="flex items-center gap-4">
            <span>Privacy policy</span>
            <span aria-hidden="true">·</span>
            <span>Terms of borrowing</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Footer
