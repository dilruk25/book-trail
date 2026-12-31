import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as bookService from '../services/bookService.ts'
import type { Book, BookInput } from '../types/book.ts'
import {
  bookQueryKeys,
  useCreateBookMutation,
  useDeleteBookMutation,
  useUpdateBookMutation,
} from './useBooksQuery.ts'

const sampleBook: Book = {
  id: 'BK-001',
  title: 'Atomic Habits',
  author: 'James Clear',
  genre: 'Self-help',
  description: 'A practical guide to building good habits.',
  publishedYear: 2018,
  totalCopies: 5,
  availableCopies: 3,
  rating: 4.8,
}

const sampleInput: BookInput = {
  title: 'Deep Work',
  author: 'Cal Newport',
  genre: 'Self-help',
  description: 'Rules for focused success in a distracted world.',
  publishedYear: 2016,
  totalCopies: 4,
  availableCopies: 4,
  rating: 4.7,
}

const createWrapper = (queryClient: QueryClient) => {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('useBooksQuery mutations', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    bookService.resetSimulatedBookMutations()
  })

  it('cancels in-flight books queries before updating cache on create, update, and delete', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    queryClient.setQueryData<Book[]>(bookQueryKeys.all, [sampleBook])

    const cancelSpy = vi.spyOn(queryClient, 'cancelQueries')
    const createdBook: Book = { id: 'BK-002', ...sampleInput }
    const updatedBook: Book = { ...createdBook, title: 'Deep Work (Revised)' }

    vi.spyOn(bookService, 'createBook').mockResolvedValue(createdBook)
    vi.spyOn(bookService, 'updateBook').mockResolvedValue(updatedBook)
    vi.spyOn(bookService, 'deleteBook').mockResolvedValue()

    const wrapper = createWrapper(queryClient)
    const { result: createResult } = renderHook(() => useCreateBookMutation(), { wrapper })
    const { result: updateResult } = renderHook(() => useUpdateBookMutation(), { wrapper })
    const { result: deleteResult } = renderHook(() => useDeleteBookMutation(), { wrapper })

    await act(async () => {
      await createResult.current.mutateAsync(sampleInput)
    })
    expect(cancelSpy).toHaveBeenNthCalledWith(1, { queryKey: bookQueryKeys.all })
    expect(queryClient.getQueryData<Book[]>(bookQueryKeys.all)?.map((b) => b.id)).toEqual([
      'BK-002',
      'BK-001',
    ])

    await act(async () => {
      await updateResult.current.mutateAsync({ id: 'BK-002', input: sampleInput })
    })
    expect(cancelSpy).toHaveBeenNthCalledWith(2, { queryKey: bookQueryKeys.all })
    expect(
      queryClient.getQueryData<Book[]>(bookQueryKeys.all)?.find((b) => b.id === 'BK-002')?.title,
    ).toBe('Deep Work (Revised)')

    await act(async () => {
      await deleteResult.current.mutateAsync({ id: 'BK-002' })
    })
    expect(cancelSpy).toHaveBeenNthCalledWith(3, { queryKey: bookQueryKeys.all })
    expect(queryClient.getQueryData<Book[]>(bookQueryKeys.all)?.map((b) => b.id)).toEqual([
      'BK-001',
    ])
  })
})
