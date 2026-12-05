import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { AvailabilityFilter, BookSortOption } from '../types/book.ts'

interface BookFilterState {
  searchQuery: string
  selectedGenre: string
  availability: AvailabilityFilter
  sortBy: BookSortOption
  currentPage: number
  pageSize: number
  setSearchQuery: (query: string) => void
  setSelectedGenre: (genre: string) => void
  setAvailability: (availability: AvailabilityFilter) => void
  setSortBy: (sortBy: BookSortOption) => void
  setCurrentPage: (page: number) => void
  resetFilters: () => void
}

/** Zustand store managing client-side filter, sort, and pagination state for the book catalog. */
export const useBookStore = create<BookFilterState>((set) => ({
  searchQuery: '',
  selectedGenre: 'All',
  availability: 'all',
  sortBy: 'recommended',
  currentPage: 1,
  pageSize: 6,
  setSearchQuery: (searchQuery) => set({ searchQuery, currentPage: 1 }),
  setSelectedGenre: (selectedGenre) => set({ selectedGenre, currentPage: 1 }),
  setAvailability: (availability) => set({ availability, currentPage: 1 }),
  setSortBy: (sortBy) => set({ sortBy, currentPage: 1 }),
  setCurrentPage: (page) =>
    set({
      currentPage: Math.max(1, Number.isFinite(page) ? Math.floor(page) : 1),
    }),
  resetFilters: () =>
    set({
      searchQuery: '',
      selectedGenre: 'All',
      availability: 'all',
      sortBy: 'recommended',
      currentPage: 1,
    }),
}))

/** Shallow-selected filter, sort, and pagination state and actions for catalog views. */
export const useBookFilterState = () =>
  useBookStore(
    useShallow((state) => ({
      searchQuery: state.searchQuery,
      selectedGenre: state.selectedGenre,
      availability: state.availability,
      sortBy: state.sortBy,
      currentPage: state.currentPage,
      pageSize: state.pageSize,
      setSearchQuery: state.setSearchQuery,
      setSelectedGenre: state.setSelectedGenre,
      setAvailability: state.setAvailability,
      setSortBy: state.setSortBy,
      setCurrentPage: state.setCurrentPage,
      resetFilters: state.resetFilters,
    })),
  )
