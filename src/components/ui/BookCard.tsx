import { Link } from 'react-router'
import type { Book } from '../../types/book.ts'
import Badge from './Badge.tsx'
import BookCover from './BookCover.tsx'

export type BookCardProps = Book

const BookCard = ({ id, title, author, genre, availableCopies, coverImage }: BookCardProps) => {
  return (
    <Link
      to={`/books/${id}`}
      className="group block h-full rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
    >
      <article className="flex h-full flex-col gap-[10px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[16px] transition group-hover:border-[var(--color-accent)]/40 group-hover:shadow-md">
        <div className="flex h-[254px] w-full items-center justify-center bg-[var(--color-tint)] p-[16px]">
          <BookCover
            title={title}
            author={author}
            genre={genre}
            coverImage={coverImage}
            size="card"
          />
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
