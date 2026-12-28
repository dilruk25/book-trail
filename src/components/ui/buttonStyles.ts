export type ButtonVariant = 'primary' | 'secondary'

const BASE_BUTTON_CLASSES =
  'inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[8px] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[var(--color-accent)] text-[var(--color-on-accent)] hover:opacity-95',
  secondary:
    'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-accent)] hover:bg-[var(--color-tint)]/50',
}

/** Returns BookTrail's shared button classes for both `<Button>` and styled `<Link>` controls. */
export const getButtonClasses = (variant: ButtonVariant = 'primary', className?: string): string =>
  [BASE_BUTTON_CLASSES, VARIANT_CLASSES[variant], className].filter(Boolean).join(' ')
