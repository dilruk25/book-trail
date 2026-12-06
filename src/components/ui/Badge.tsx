export interface BadgeProps {
  available: boolean
  className?: string
}

const Badge = ({ available, className }: BadgeProps) => {
  return (
    <span
      className={[
        'inline-flex items-center rounded-[40px] bg-[var(--color-tint)] px-[10px] py-[6px] text-[12px] leading-[1.45] font-medium',
        available ? 'text-[var(--color-accent)]' : 'text-[var(--color-muted)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {available ? '● Available' : '● On loan'}
    </span>
  )
}

export default Badge
