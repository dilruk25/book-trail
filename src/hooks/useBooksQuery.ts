import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createBook, deleteBook, fetchBooks, updateBook } from '../services/bookService.ts'
import type { Book, BookInput } from '../types/book.ts'
import type { LoanRecord } from '../types/loan.ts'

const CATALOG_STALE_TIME_MS = 5 * 60 * 1000

export const bookQueryKeys = {
  all: ['books'] as const,
}

const booksQueryOptions = () =>
  queryOptions({
    queryKey: bookQueryKeys.all,
    queryFn: ({ signal }) => fetchBooks(signal),
    staleTime: CATALOG_STALE_TIME_MS,
  })

export const useBooksQuery = (options?: { enabled?: boolean }) =>
  useQuery({
    ...booksQueryOptions(),
    enabled: options?.enabled ?? true,
  })

export const useCreateBookMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: BookInput) => createBook(input),
    onSuccess: async (createdBook) => {
      await queryClient.cancelQueries({ queryKey: bookQueryKeys.all })
      const current = queryClient.getQueryData<Book[]>(bookQueryKeys.all)
      if (current) {
        queryClient.setQueryData<Book[]>(bookQueryKeys.all, [createdBook, ...current])
      }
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
    onSuccess: async (updatedBook) => {
      await queryClient.cancelQueries({ queryKey: bookQueryKeys.all })
      queryClient.setQueryData<Book[]>(bookQueryKeys.all, (current) =>
        current?.map((book) => (book.id === updatedBook.id ? updatedBook : book)),
      )
    },
  })
}

export const useDeleteBookMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, loans = [] }: { id: string; loans?: LoanRecord[] }) => deleteBook(id, loans),
    onSuccess: async (_data, { id }) => {
      await queryClient.cancelQueries({ queryKey: bookQueryKeys.all })
      queryClient.setQueryData<Book[]>(bookQueryKeys.all, (current) =>
        current?.filter((book) => book.id !== id),
      )
    },
  })
}
