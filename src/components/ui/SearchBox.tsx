import type { RefObject } from 'react'
import searchGlyph from '../../assets/icons/search-glyph.svg'
import Button from './Button.tsx'

export interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
  onSubmit?: () => void
  placeholder?: string
  ariaLabel?: string
  submitLabel?: string
  id?: string
  inputRef?: RefObject<HTMLInputElement | null>
}

const SearchBox = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search by title, author, or ISBN',
  ariaLabel = 'Search books by title or author',
  submitLabel = 'Search',
  id = 'book-search-input',
  inputRef,
}: SearchBoxProps) => {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.()
      }}
      className="flex w-full flex-col gap-[20px] md:flex-row md:items-center md:gap-[16px]"
    >
      <div className="flex min-h-[48px] w-full flex-1 items-center gap-[12px] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[14px] focus-within:border-[var(--color-accent)] focus-within:ring-2 focus-within:ring-[var(--color-accent)]/15">
        <img
          src={searchGlyph}
          alt=""
          width={24}
          height={24}
          className="icon-adaptive size-6 shrink-0"
        />
        <label htmlFor={id} className="sr-only">
          {ariaLabel}
        </label>
        <input
          ref={inputRef}
          id={id}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-[15px] leading-[1.55] text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:outline-none"
        />
      </div>

      <Button type="submit" variant="primary" className="w-full shrink-0 md:w-auto">
        {submitLabel}
      </Button>
    </form>
  )
}

export default SearchBox
