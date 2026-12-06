import { useState } from 'react'
import { Link } from 'react-router'
import type { Book } from '../../types/book.ts'
import Badge from './Badge.tsx'

export type BookCardProps = Book

const BookCard = ({ id, title, author, genre, availableCopies, coverImage }: BookCardProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const hasCoverImage = Boolean(coverImage && failedSrc !== coverImage)

  return (
    <Link
      to={`/books/${id}`}
      className="group block h-full rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
    >
      <article className="flex h-full flex-col gap-[10px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[16px] transition group-hover:border-[var(--color-accent)]/40 group-hover:shadow-md">
        <div className="flex h-[254px] w-full items-center justify-center bg-[var(--color-tint)] p-[16px]">
          <div className="relative h-[216px] w-[144px] shrink-0 overflow-hidden rounded-[2px]">
            {hasCoverImage && coverImage ? (
              <img
                src={coverImage}
                alt={`${title} cover`}
                onError={() => setFailedSrc(coverImage)}
                className="size-full rounded-[2px] object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex size-full flex-col justify-between rounded-[2px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-left shadow-xs"
              >
                <span className="text-[10px] font-semibold tracking-wider text-[var(--color-accent)] uppercase">
                  {genre}
                </span>
                <span className="line-clamp-4 font-serif text-[13px] leading-snug font-medium text-[var(--color-text)]">
                  {title}
                </span>
                <span className="line-clamp-1 text-[11px] text-[var(--color-muted)]">{author}</span>
              </div>
            )}
          </div>
        </div>

        <Badge available={availableCopies > 0} className="self-start" />

        <h2 className="font-serif text-[20px] leading-[1.45] font-medium text-[var(--color-text)]">
          {title}
        </h2>
        <p className="text-[14px] leading-[1.45] text-[var(--color-muted)]">{author}</p>
      </article>
    </Link>
  )
}

export default BookCard
