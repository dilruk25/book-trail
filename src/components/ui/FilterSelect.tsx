import { useId } from 'react'
import chevronGlyph from '../../assets/icons/chevron-glyph.svg'

export interface FilterSelectOption<T extends string = string> {
  value: T
  label: string
}

export interface FilterSelectProps<T extends string = string> {
  label: string
  value: T
  options: readonly FilterSelectOption<T>[]
  onChange: (value: T) => void
  className?: string
}

const FilterSelect = <T extends string = string>({
  label,
  value,
  options,
  onChange,
  className = '',
}: FilterSelectProps<T>) => {
  const selectId = useId()

  return (
    <div className="relative w-full md:w-auto">
      <label htmlFor={selectId} className="sr-only">
        {label}
      </label>
      <select
        id={selectId}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className={`min-h-[48px] w-full cursor-pointer appearance-none rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] py-[12px] pr-[44px] pl-[12px] text-[14px] leading-[1.55] font-medium text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none md:w-auto ${className}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <img
        src={chevronGlyph}
        alt=""
        width={24}
        height={24}
        className="icon-adaptive pointer-events-none absolute top-1/2 right-[12px] size-6 -translate-y-1/2"
      />
    </div>
  )
}

export default FilterSelect
