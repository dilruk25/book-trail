import { queryOptions, useQuery } from '@tanstack/react-query'
import { fetchBooks, getBookById, getBookGenres } from '../services/bookService.ts'
import type { Book } from '../types/book.ts'

const CATALOG_STALE_TIME_MS = 5 * 60 * 1000

export const bookQueryKeys = {
  all: ['books'] as const,
  detail: (id: string) => ['books', 'detail', id] as const,
}

export const booksQueryOptions = () =>
  queryOptions({
    queryKey: bookQueryKeys.all,
    queryFn: ({ signal }) => fetchBooks(signal),
    staleTime: CATALOG_STALE_TIME_MS,
  })

export const bookByIdQueryOptions = (id: string) =>
  queryOptions({
    queryKey: bookQueryKeys.detail(id),
    queryFn: ({ signal }) => getBookById(id, signal),
    staleTime: CATALOG_STALE_TIME_MS,
  })

export const useBooksQuery = <TData = Book[]>(select?: (books: Book[]) => TData) =>
  useQuery({
    ...booksQueryOptions(),
    select,
  })

export const useBookGenresQuery = () => useBooksQuery(getBookGenres)

export const useBookByIdQuery = (id?: string) => {
  const normalizedId = id?.trim() ?? ''

  return useQuery({
    ...bookByIdQueryOptions(normalizedId),
    enabled: normalizedId.length > 0,
  })
}
