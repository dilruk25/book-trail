import type { ReactNode } from 'react'
import { Link } from 'react-router'

export interface AuthFormShellProps {
  eyebrow: string
  title: string
  subtitle: string
  footerPrompt: string
  footerLinkLabel: string
  footerLinkTo: string
  footerLinkState?: unknown
  children: ReactNode
}

const AuthFormShell = ({
  eyebrow,
  title,
  subtitle,
  footerPrompt,
  footerLinkLabel,
  footerLinkTo,
  footerLinkState,
  children,
}: AuthFormShellProps) => {
  return (
    <section
      aria-labelledby="auth-page-title"
      className="mx-auto flex w-full max-w-[520px] flex-col gap-[24px] py-[16px] md:py-[32px]"
    >
      <div className="flex flex-col gap-[24px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[24px] shadow-xs md:p-[36px]">
        <div className="flex flex-col gap-[8px]">
          <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
            {eyebrow}
          </p>
          <h1
            id="auth-page-title"
            className="font-serif text-[32px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[38px]"
          >
            {title}
          </h1>
          <p className="text-[15px] leading-[1.55] text-[var(--color-muted)]">{subtitle}</p>
        </div>

        {children}

        <div className="border-t border-[var(--color-border)] pt-[18px] text-[14px] leading-[1.5] text-[var(--color-muted)]">
          <span>{footerPrompt} </span>
          <Link
            to={footerLinkTo}
            state={footerLinkState}
            className="font-semibold text-[var(--color-accent)] hover:underline"
          >
            {footerLinkLabel}
          </Link>
        </div>
      </div>

      <p className="rounded-[10px] border border-[var(--color-demo-border)] bg-[var(--color-demo-bg)] px-[14px] py-[10px] text-center text-[12px] leading-[1.55] font-medium text-[var(--color-demo-text)]">
        Browser-only demo: your session stays in memory and resets if you refresh the page.
      </p>
    </section>
  )
}

export default AuthFormShell
