import { useId, useState, type ComponentPropsWithRef } from 'react'

export type InputFieldProps = Omit<ComponentPropsWithRef<'input'>, 'size'> & {
  label: string
  error?: string
  helperText?: string
  showPasswordToggle?: boolean
}

const EyeIcon = ({ open }: { open: boolean }) =>
  open ? (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.34 4.35" />
      <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3.6 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  )

const InputField = ({
  id,
  label,
  type = 'text',
  error,
  helperText,
  showPasswordToggle = false,
  className,
  disabled,
  required,
  ref,
  ...props
}: InputFieldProps) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const helperId = `${inputId}-helper`
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  const resolvedType = showPasswordToggle ? (isPasswordVisible ? 'text' : 'password') : type

  const describedBy =
    [error ? errorId : null, helperText ? helperId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex w-full flex-col gap-[6px]">
      <label
        htmlFor={inputId}
        className="text-[14px] leading-[1.45] font-medium text-[var(--color-text)]"
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ml-[4px] text-[var(--color-accent)]">
            *
          </span>
        )}
      </label>

      <div
        className={[
          'flex min-h-[48px] w-full items-center gap-[8px] rounded-[8px] border bg-[var(--color-surface)] px-[14px] transition focus-within:ring-2',
          error
            ? 'border-red-600 focus-within:border-red-600 focus-within:ring-red-600/15 dark:border-red-400 dark:focus-within:border-red-400'
            : 'border-[var(--color-border)] focus-within:border-[var(--color-accent)] focus-within:ring-[var(--color-accent)]/15',
          disabled ? 'cursor-not-allowed opacity-60' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={[
            'w-full bg-transparent py-[11px] text-[15px] leading-[1.5] text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:outline-none disabled:cursor-not-allowed',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />

        {showPasswordToggle && (
          <button
            type="button"
            disabled={disabled}
            aria-label={
              isPasswordVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`
            }
            aria-pressed={isPasswordVisible}
            onClick={() => setIsPasswordVisible((prev) => !prev)}
            className="-mr-[8px] inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[var(--color-muted)] transition hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <EyeIcon open={isPasswordVisible} />
          </button>
        )}
      </div>

      {helperText && (
        <p id={helperId} className="text-[12px] leading-[1.45] text-[var(--color-muted)]">
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          className="text-[13px] leading-[1.45] font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export default InputField
