import { useParams } from 'react-router'
import BookDetailsSection from '../features/books/components/BookDetailsSection.tsx'
import { useBookByIdQuery } from '../hooks/useBooksQuery.ts'

const BookDetailsPage = () => {
  const { id } = useParams<{ id: string }>()
  const normalizedId = id?.trim() ?? ''
  const isInvalidId = normalizedId.length === 0

  const { data: book, isLoading, isError, error, refetch } = useBookByIdQuery(normalizedId)

  const errorMessage = error instanceof Error ? error.message : 'Unable to load book details.'
  const isNotFound = isInvalidId || (!isLoading && !isError && book === null)

  return (
    <BookDetailsSection
      book={book ?? null}
      isLoading={!isInvalidId && isLoading}
      isError={!isInvalidId && isError}
      isNotFound={isNotFound}
      errorMessage={errorMessage}
      onRetry={() => {
        void refetch()
      }}
    />
  )
}

export default BookDetailsPage
