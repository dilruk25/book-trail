import type { ComponentPropsWithRef } from 'react'

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: 'primary' | 'secondary'
}

const Button = ({
  type = 'button',
  variant = 'primary',
  className,
  children,
  ref,
  ...props
}: ButtonProps) => {
  const variantClasses =
    variant === 'secondary'
      ? 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-accent)] hover:bg-[var(--color-tint)]/50'
      : 'bg-[var(--color-accent)] text-[var(--color-on-accent)] hover:opacity-95'

  return (
    <button
      ref={ref}
      type={type}
      className={[
        'inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[8px] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
