export interface Book {
  id: string
  title: string
  author: string
  genre: string
  description: string
  publishedYear: number
  totalCopies: number
  availableCopies: number
  rating: number
  coverImage?: string
  isbn?: string
}

export type AvailabilityFilter = 'all' | 'available' | 'on-loan'

export type BookSortOption = 'recommended' | 'title-asc' | 'rating-desc' | 'newest'

export interface BookFilterCriteria {
  searchQuery: string
  selectedGenre: string
  availability?: AvailabilityFilter
  sortBy?: BookSortOption
}

export type PaginationToken = number | 'ellipsis'

export interface BookCatalogView {
  items: Book[]
  genres: string[]
  totalCatalogCount: number
  totalFilteredCount: number
  currentPage: number
  totalPages: number
  startIndex: number
  endIndex: number
  paginationTokens: PaginationToken[]
}
