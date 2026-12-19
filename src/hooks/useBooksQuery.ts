import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createBook,
  deleteBook,
  fetchBooks,
  getBookById,
  getBookGenres,
  updateBook,
} from '../services/bookService.ts'
import type { Book, BookInput } from '../types/book.ts'
import type { LoanRecord } from '../types/loan.ts'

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

export const useCreateBookMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: BookInput) => createBook(input),
    onSuccess: (createdBook) => {
      queryClient.setQueryData<Book[]>(bookQueryKeys.all, (current) =>
        current ? [createdBook, ...current] : [createdBook],
      )
      queryClient.setQueryData<Book | null>(bookQueryKeys.detail(createdBook.id), createdBook)
      void queryClient.invalidateQueries({ queryKey: bookQueryKeys.all })
    },
  })
}

export const useUpdateBookMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
      loans = [],
    }: {
      id: string
      input: BookInput
      loans?: LoanRecord[]
    }) => updateBook(id, input, loans),
    onSuccess: (updatedBook) => {
      queryClient.setQueryData<Book[]>(bookQueryKeys.all, (current) =>
        current?.map((book) => (book.id === updatedBook.id ? updatedBook : book)),
      )
      queryClient.setQueryData<Book | null>(bookQueryKeys.detail(updatedBook.id), updatedBook)
      void queryClient.invalidateQueries({ queryKey: bookQueryKeys.all })
      void queryClient.invalidateQueries({ queryKey: bookQueryKeys.detail(updatedBook.id) })
    },
  })
}

export const useDeleteBookMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, loans = [] }: { id: string; loans?: LoanRecord[] }) => deleteBook(id, loans),
    onSuccess: (_data, { id }) => {
      queryClient.setQueryData<Book[]>(bookQueryKeys.all, (current) =>
        current?.filter((book) => book.id !== id),
      )
      queryClient.removeQueries({ queryKey: bookQueryKeys.detail(id) })
      void queryClient.invalidateQueries({ queryKey: bookQueryKeys.all })
    },
  })
}
