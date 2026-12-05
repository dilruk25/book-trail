import { queryOptions, useQuery } from '@tanstack/react-query'
import { fetchBooks, getBookGenres } from '../services/bookService.ts'
import type { Book } from '../types/book.ts'

export const bookQueryKeys = {
  all: ['books'] as const,
}

export const booksQueryOptions = () =>
  queryOptions({
    queryKey: bookQueryKeys.all,
    queryFn: ({ signal }) => fetchBooks(signal),
    staleTime: 5 * 60 * 1000,
  })

export const useBooksQuery = <TData = Book[]>(select?: (books: Book[]) => TData) =>
  useQuery({
    ...booksQueryOptions(),
    select,
  })

export const useBookGenresQuery = () => useBooksQuery(getBookGenres)
