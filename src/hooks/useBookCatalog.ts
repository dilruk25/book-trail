import { useMemo } from 'react'
import { getBookCatalogView } from '../services/bookService.ts'
import { useBookFilterState } from '../stores/useBookStore.ts'
import type { Book } from '../types/book.ts'
import { useBookGenresQuery, useBooksQuery } from './useBooksQuery.ts'

const EMPTY_BOOKS: Book[] = []

/** Combines catalog query data with client-side filter, sort, and pagination state. */
export const useBookCatalog = () => {
  const { data: books = EMPTY_BOOKS, isLoading, isError, error, refetch } = useBooksQuery()
  const genresQuery = useBookGenresQuery()
  const {
    searchQuery,
    selectedGenre,
    availability,
    sortBy,
    currentPage,
    pageSize,
    setSearchQuery,
    setSelectedGenre,
    setAvailability,
    setSortBy,
    setCurrentPage,
    resetFilters,
  } = useBookFilterState()

  const catalogView = useMemo(
    () =>
      getBookCatalogView(books, {
        searchQuery,
        selectedGenre,
        availability,
        sortBy,
        currentPage,
        pageSize,
      }),
    [books, searchQuery, selectedGenre, availability, sortBy, currentPage, pageSize],
  )

  const errorMessage = error instanceof Error ? error.message : 'Unable to load books.'
  const isEmpty = !isLoading && !isError && catalogView.totalFilteredCount === 0

  return {
    ...catalogView,
    genres: genresQuery.data ?? catalogView.genres,
    searchQuery,
    selectedGenre,
    availability,
    sortBy,
    isLoading,
    isError,
    errorMessage,
    isEmpty,
    refetch,
    setSearchQuery,
    setSelectedGenre,
    setAvailability,
    setSortBy,
    setCurrentPage,
    resetFilters,
  }
}
