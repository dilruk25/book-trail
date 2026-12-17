import type {
  Book,
  BookCatalogView,
  BookFilterCriteria,
  BookSortOption,
  PaginationToken,
} from '../types/book.ts'

export type { BookFilterCriteria }

const DEFAULT_PAGE_SIZE = 6

const getBooksDataUrl = (): string => {
  const baseUrl = import.meta.env.BASE_URL || '/'
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
  return `${normalizedBase}data/books.json`
}

const isOptionalString = (value: unknown): value is string | undefined =>
  value === undefined || typeof value === 'string'

const isBookRecord = (value: unknown): value is Book => {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.author === 'string' &&
    typeof candidate.genre === 'string' &&
    typeof candidate.description === 'string' &&
    typeof candidate.publishedYear === 'number' &&
    Number.isFinite(candidate.publishedYear) &&
    typeof candidate.totalCopies === 'number' &&
    Number.isFinite(candidate.totalCopies) &&
    typeof candidate.availableCopies === 'number' &&
    Number.isFinite(candidate.availableCopies) &&
    typeof candidate.rating === 'number' &&
    Number.isFinite(candidate.rating) &&
    isOptionalString(candidate.coverImage) &&
    isOptionalString(candidate.isbn)
  )
}

/** Fetches the book catalog from the static JSON dataset in public/data/books.json. */
export const fetchBooks = async (signal?: AbortSignal): Promise<Book[]> => {
  const response = await fetch(getBooksDataUrl(), { signal })
  if (!response.ok) {
    throw new Error(`Failed to load books (${response.status})`)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data) || !data.every(isBookRecord)) {
    throw new Error('Invalid books data format')
  }

  return data
}

/** Finds a single book by ID from the catalog, or returns null when not found. */
export const getBookById = async (id: string, signal?: AbortSignal): Promise<Book | null> => {
  const normalizedId = id.trim()
  if (normalizedId === '') {
    return null
  }

  const books = await fetchBooks(signal)
  return books.find((book) => book.id === normalizedId) ?? null
}

/** Selects up to `limit` related books, prioritizing the same genre and higher ratings. */
export const getRelatedBooks = (books: Book[], targetBook: Book, limit = 3): Book[] => {
  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 3
  if (safeLimit === 0) {
    return []
  }

  return books
    .filter((book) => book.id !== targetBook.id)
    .sort((a, b) => {
      const aSameGenre = a.genre === targetBook.genre ? 1 : 0
      const bSameGenre = b.genre === targetBook.genre ? 1 : 0
      if (aSameGenre !== bSameGenre) {
        return bSameGenre - aSameGenre
      }

      if (a.rating !== b.rating) {
        return b.rating - a.rating
      }

      return a.title.localeCompare(b.title)
    })
    .slice(0, safeLimit)
}

/** Returns sorted unique genres from the catalog prefixed with 'All'. */
export const getBookGenres = (books: Book[]): string[] => {
  const unique = Array.from(new Set(books.map((b) => b.genre))).sort()
  return ['All', ...unique]
}

/** Filters books by selected genre, availability, and case-insensitive title, author, or ISBN query. */
export const filterBooks = (
  books: Book[],
  { searchQuery, selectedGenre, availability = 'all' }: BookFilterCriteria,
): Book[] => {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  return books.filter((item) => {
    const matchesGenre = selectedGenre === 'All' || item.genre === selectedGenre
    const matchesAvailability =
      availability === 'all' ||
      (availability === 'available' ? item.availableCopies > 0 : item.availableCopies === 0)
    const matchesQuery =
      normalizedQuery === '' ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.author.toLowerCase().includes(normalizedQuery) ||
      (item.isbn?.toLowerCase().includes(normalizedQuery) ?? false)

    return matchesGenre && matchesAvailability && matchesQuery
  })
}

/** Returns a new array of books ordered according to the selected sort option. */
export const sortBooks = (books: Book[], sortBy: BookSortOption = 'recommended'): Book[] => {
  const copy = [...books]

  switch (sortBy) {
    case 'recommended':
      return copy
    case 'title-asc':
      return copy.sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id))
    case 'rating-desc':
      return copy.sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title))
    case 'newest':
      return copy.sort(
        (a, b) => b.publishedYear - a.publishedYear || a.title.localeCompare(b.title),
      )
  }
}

/** Slices books into a clamped page and computes 1-based range bounds. */
export const paginateBooks = (
  books: Book[],
  requestedPage: number,
  pageSize: number,
): {
  items: Book[]
  currentPage: number
  totalPages: number
  startIndex: number
  endIndex: number
} => {
  const flooredSize = Number.isFinite(pageSize) ? Math.floor(pageSize) : 0
  const safePageSize = flooredSize > 0 ? flooredSize : DEFAULT_PAGE_SIZE

  if (books.length === 0) {
    return {
      items: [],
      currentPage: 1,
      totalPages: 1,
      startIndex: 0,
      endIndex: 0,
    }
  }

  const totalPages = Math.max(1, Math.ceil(books.length / safePageSize))
  const flooredPage = Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1
  const currentPage = Math.min(Math.max(1, flooredPage), totalPages)
  const offset = (currentPage - 1) * safePageSize
  const items = books.slice(offset, offset + safePageSize)

  return {
    items,
    currentPage,
    totalPages,
    startIndex: offset + 1,
    endIndex: offset + items.length,
  }
}

/** Builds compact pagination tokens with ellipsis for large page counts. */
export const getPaginationTokens = (currentPage: number, totalPages: number): PaginationToken[] => {
  if (totalPages <= 1) {
    return []
  }

  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const flooredPage = Number.isFinite(currentPage) ? Math.floor(currentPage) : 1
  const safePage = Math.min(Math.max(1, flooredPage), totalPages)

  if (safePage <= 3) {
    return [1, 2, 3, 4, 'ellipsis', totalPages]
  }

  if (safePage >= totalPages - 2) {
    return [1, 'ellipsis', totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }

  return [1, 'ellipsis', safePage - 1, safePage, safePage + 1, 'ellipsis', totalPages]
}

/** Composes filtering, sorting, pagination, and genre extraction into a catalog view model. */
export const getBookCatalogView = (
  books: Book[],
  params: BookFilterCriteria & { currentPage: number; pageSize: number },
): BookCatalogView => {
  const genres = getBookGenres(books)
  const filteredBooks = filterBooks(books, params)
  const sortedBooks = sortBooks(filteredBooks, params.sortBy)
  const paginated = paginateBooks(sortedBooks, params.currentPage, params.pageSize)
  const paginationTokens = getPaginationTokens(paginated.currentPage, paginated.totalPages)

  return {
    items: paginated.items,
    genres,
    totalCatalogCount: books.length,
    totalFilteredCount: sortedBooks.length,
    currentPage: paginated.currentPage,
    totalPages: paginated.totalPages,
    startIndex: paginated.startIndex,
    endIndex: paginated.endIndex,
    paginationTokens,
  }
}
