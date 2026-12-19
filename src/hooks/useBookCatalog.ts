import { useMemo } from 'react'
import { getBookCatalogView } from '../services/bookService.ts'
import { getEffectiveAvailableCopies } from '../services/loanService.ts'
import { useBookFilterState } from '../stores/useBookStore.ts'
import { useLoanState } from '../stores/useLoanStore.ts'
import type { Book } from '../types/book.ts'
import { useBookGenresQuery, useBooksQuery } from './useBooksQuery.ts'

const EMPTY_BOOKS: Book[] = []

/** Combines catalog query data with client-side filter, sort, pagination, and active loan state. */
export const useBookCatalog = () => {
  const { data: books = EMPTY_BOOKS, isLoading, isError, error, refetch } = useBooksQuery()
  const genresQuery = useBookGenresQuery()
  const { loans } = useLoanState()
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

  const effectiveBooks = useMemo(
    () =>
      books.map((book) => ({
        ...book,
        availableCopies: getEffectiveAvailableCopies(book, loans),
      })),
    [books, loans],
  )

  const catalogView = useMemo(
    () =>
      getBookCatalogView(effectiveBooks, {
        searchQuery,
        selectedGenre,
        availability,
        sortBy,
        currentPage,
        pageSize,
      }),
    [effectiveBooks, searchQuery, selectedGenre, availability, sortBy, currentPage, pageSize],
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
