import BookCard from '../../../components/ui/BookCard.tsx'
import { getEffectiveAvailableCopies } from '../../../services/loanService.ts'
import type { Book } from '../../../types/book.ts'
import type { LoanRecord } from '../../../types/loan.ts'

export interface RelatedBooksSectionProps {
  books: Book[]
  loans: LoanRecord[]
}

const RelatedBooksSection = ({ books, loans }: RelatedBooksSectionProps) => {
  if (books.length === 0) {
    return null
  }

  return (
    <section
      aria-labelledby="related-books-heading"
      className="w-full border-t border-[var(--color-border)] bg-[var(--color-surface)]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[36px] md:gap-[28px] md:px-[40px] md:py-[56px] lg:px-[64px] xl:px-[96px]">
        <h2
          id="related-books-heading"
          className="font-serif text-[28px] leading-[1.18] font-normal text-[var(--color-text)] md:text-[36px]"
        >
          If this caught your eye…
        </h2>

        <div className="grid grid-cols-1 gap-[20px] md:grid-cols-3 md:gap-[24px]">
          {books.map((relatedBook) => (
            <BookCard
              key={relatedBook.id}
              {...relatedBook}
              availableCopies={getEffectiveAvailableCopies(relatedBook, loans)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default RelatedBooksSection
