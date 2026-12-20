import type {
  Book,
  BookCatalogView,
  BookFilterCriteria,
  BookFormFieldErrors,
  BookFormValues,
  BookInput,
  BookSortOption,
  BookValidationResult,
  PaginationToken,
} from '../types/book.ts'
import type { LoanRecord } from '../types/loan.ts'

export type { BookFilterCriteria }

const DEFAULT_PAGE_SIZE = 6
const MIN_PUBLISHED_YEAR = 1450
const SIMULATED_CRUD_DELAY_MS = 80
const ISBN_PATTERN = /^(?:\d{9}[\dX]|\d{13})$/i

let createdBooks: Book[] = []
let updatedBooksById = new Map<string, Book>()
let deletedBookIds = new Set<string>()
let knownBaseBookIds: Set<string> | null = null
let bookSequence = 0

export const EMPTY_BOOK_FORM_VALUES: BookFormValues = {
  title: '',
  author: '',
  genre: '',
  description: '',
  publishedYear: '',
  totalCopies: '1',
  availableCopies: '1',
  rating: '4.5',
  isbn: '',
  coverImage: '',
}

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

/** Resets client-side simulated book CRUD mutations (intended for test isolation). */
export const resetSimulatedBookMutations = (): void => {
  createdBooks = []
  updatedBooksById = new Map()
  deletedBookIds = new Set()
  knownBaseBookIds = null
  bookSequence = 0
}

/** Converts a Book record into controlled string form values for pre-populated edit forms. */
export const bookToFormValues = (book: Book): BookFormValues => ({
  title: book.title,
  author: book.author,
  genre: book.genre,
  description: book.description,
  publishedYear: String(book.publishedYear),
  totalCopies: String(book.totalCopies),
  availableCopies: String(book.availableCopies),
  rating: String(book.rating),
  isbn: book.isbn ?? '',
  coverImage: book.coverImage ?? '',
})

const isValidCoverImage = (value: string): boolean => {
  if (value.startsWith('/') && !value.startsWith('//')) {
    return value.length > 1
  }
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/** Validates controlled book form inputs and produces either field errors or a typed BookInput. */
export const validateBookForm = (
  values: BookFormValues,
  options: { minTotalCopies?: number } = {},
): BookValidationResult => {
  const errors: BookFormFieldErrors = {}
  const maxYear = new Date().getFullYear()
  const minTotalCopies = options.minTotalCopies ?? 0

  const title = values.title.trim()
  if (title.length === 0) {
    errors.title = 'Book title is required.'
  }

  const author = values.author.trim()
  if (author.length === 0) {
    errors.author = 'Author name is required.'
  }

  const genre = values.genre.trim()
  if (genre.length === 0) {
    errors.genre = 'Genre is required.'
  }

  const description = values.description.trim()
  if (description.length === 0) {
    errors.description = 'Description is required.'
  }

  const yearRaw = values.publishedYear.trim()
  const publishedYear = Number(yearRaw)
  if (yearRaw.length === 0) {
    errors.publishedYear = 'Published year is required.'
  } else if (!Number.isInteger(publishedYear)) {
    errors.publishedYear = 'Published year must be a whole number.'
  } else if (publishedYear < MIN_PUBLISHED_YEAR || publishedYear > maxYear) {
    errors.publishedYear = `Published year must be between ${MIN_PUBLISHED_YEAR} and ${maxYear}.`
  }

  const totalRaw = values.totalCopies.trim()
  const totalCopies = Number(totalRaw)
  const hasValidTotal = Number.isInteger(totalCopies) && totalCopies >= 1
  if (totalRaw.length === 0) {
    errors.totalCopies = 'Total copies is required.'
  } else if (!hasValidTotal) {
    errors.totalCopies = 'Total copies must be a whole number of at least 1.'
  } else if (minTotalCopies > 0 && totalCopies < minTotalCopies) {
    errors.totalCopies = `Total copies cannot be less than ${minTotalCopies} active ${minTotalCopies === 1 ? 'loan' : 'loans'}.`
  }

  const availableRaw = values.availableCopies.trim()
  const availableCopies = Number(availableRaw)
  if (availableRaw.length === 0) {
    errors.availableCopies = 'Available copies is required.'
  } else if (!Number.isInteger(availableCopies) || availableCopies < 0) {
    errors.availableCopies = 'Available copies must be a whole number of 0 or greater.'
  } else if (hasValidTotal && availableCopies > totalCopies) {
    errors.availableCopies = 'Available copies cannot exceed total copies.'
  }

  const ratingRaw = values.rating.trim()
  const rating = Number(ratingRaw)
  if (ratingRaw.length === 0) {
    errors.rating = 'Rating is required.'
  } else if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
    errors.rating = 'Rating must be between 0 and 5.'
  }

  const isbnTrimmed = values.isbn.trim()
  if (isbnTrimmed.length > 0 && !ISBN_PATTERN.test(isbnTrimmed.replace(/[-\s]/g, ''))) {
    errors.isbn = 'Enter a valid 10- or 13-digit ISBN.'
  }

  const coverTrimmed = values.coverImage.trim()
  if (coverTrimmed.length > 0 && !isValidCoverImage(coverTrimmed)) {
    errors.coverImage = 'Enter a valid image URL (https://...) or / path.'
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors }
  }

  return {
    isValid: true,
    errors,
    parsedInput: {
      title,
      author,
      genre,
      description,
      publishedYear,
      totalCopies,
      availableCopies,
      rating,
      ...(isbnTrimmed.length > 0 ? { isbn: isbnTrimmed } : {}),
      ...(coverTrimmed.length > 0 ? { coverImage: coverTrimmed } : {}),
    },
  }
}

const validateBookInputOrThrow = (input: BookInput): BookInput => {
  const result = validateBookForm({
    title: input.title,
    author: input.author,
    genre: input.genre,
    description: input.description,
    publishedYear: String(input.publishedYear),
    totalCopies: String(input.totalCopies),
    availableCopies: String(input.availableCopies),
    rating: String(input.rating),
    isbn: input.isbn ?? '',
    coverImage: input.coverImage ?? '',
  })

  if (!result.isValid || !result.parsedInput) {
    const firstError = Object.values(result.errors)[0] ?? 'Book details are invalid.'
    throw new Error(firstError)
  }

  return result.parsedInput
}

const applyBookMutations = (baseBooks: Book[]): Book[] => {
  const activeCreated = createdBooks.filter((book) => !deletedBookIds.has(book.id))
  const mutatedBase = baseBooks
    .filter((book) => !deletedBookIds.has(book.id))
    .map((book) => updatedBooksById.get(book.id) ?? book)

  return [...activeCreated, ...mutatedBase]
}

const generateNextBookId = (): string => {
  let maxNumber = 0
  const inspectId = (id: string) => {
    const match = /^BK-(\d+)$/.exec(id)
    if (match) {
      maxNumber = Math.max(maxNumber, Number(match[1]))
    }
  }

  knownBaseBookIds?.forEach(inspectId)
  createdBooks.forEach((book) => inspectId(book.id))
  deletedBookIds.forEach(inspectId)

  bookSequence += 1
  let candidateNum = Math.max(maxNumber + 1, bookSequence)
  let candidateId = `BK-${String(candidateNum).padStart(3, '0')}`
  while (
    knownBaseBookIds?.has(candidateId) ||
    createdBooks.some((book) => book.id === candidateId) ||
    deletedBookIds.has(candidateId)
  ) {
    candidateNum += 1
    candidateId = `BK-${String(candidateNum).padStart(3, '0')}`
  }

  return candidateId
}

const bookExistsInOverlay = (id: string): boolean => {
  if (deletedBookIds.has(id)) {
    return false
  }
  if (createdBooks.some((book) => book.id === id) || updatedBooksById.has(id)) {
    return true
  }
  return knownBaseBookIds === null || knownBaseBookIds.has(id)
}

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

/** Fetches the book catalog from the static JSON dataset in public/data/books.json with client-side CRUD mutations applied. */
export const fetchBooks = async (signal?: AbortSignal): Promise<Book[]> => {
  const response = await fetch(getBooksDataUrl(), { signal })
  if (!response.ok) {
    throw new Error(`Failed to load books (${response.status})`)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data) || !data.every(isBookRecord)) {
    throw new Error('Invalid books data format')
  }

  knownBaseBookIds = new Set(data.map((book) => book.id))
  return applyBookMutations(data)
}

/** Creates a new book in client-side session memory after validating its fields. */
export const createBook = async (input: BookInput): Promise<Book> => {
  await wait(SIMULATED_CRUD_DELAY_MS)

  const validated = validateBookInputOrThrow(input)
  const createdBook: Book = {
    id: generateNextBookId(),
    ...validated,
  }

  createdBooks = [createdBook, ...createdBooks]
  return createdBook
}

/** Updates an existing book in client-side session memory while preserving its ID. */
export const updateBook = async (
  id: string,
  input: BookInput,
  activeLoans: LoanRecord[] = [],
): Promise<Book> => {
  await wait(SIMULATED_CRUD_DELAY_MS)

  const normalizedId = id.trim()
  if (normalizedId === '' || !bookExistsInOverlay(normalizedId)) {
    throw new Error('Book could not be found.')
  }

  const validated = validateBookInputOrThrow(input)
  const activeCountForBook = activeLoans.filter(
    (loan) => loan.bookId === normalizedId && loan.status === 'active',
  ).length
  if (validated.totalCopies < activeCountForBook) {
    throw new Error(
      `Total copies cannot be less than ${activeCountForBook} active ${activeCountForBook === 1 ? 'loan' : 'loans'}.`,
    )
  }

  const updatedBook: Book = {
    id: normalizedId,
    ...validated,
  }

  if (createdBooks.some((book) => book.id === normalizedId)) {
    createdBooks = createdBooks.map((book) => (book.id === normalizedId ? updatedBook : book))
  } else {
    updatedBooksById.set(normalizedId, updatedBook)
  }

  return updatedBook
}

/** Removes a book from client-side session memory if it has no active loans. */
export const deleteBook = async (id: string, activeLoans: LoanRecord[] = []): Promise<void> => {
  await wait(SIMULATED_CRUD_DELAY_MS)

  const normalizedId = id.trim()
  if (normalizedId === '' || !bookExistsInOverlay(normalizedId)) {
    throw new Error('Book could not be found.')
  }

  const hasActiveLoan = activeLoans.some(
    (loan) => loan.bookId === normalizedId && loan.status === 'active',
  )
  if (hasActiveLoan) {
    throw new Error('Cannot delete this book while it has active loans.')
  }

  createdBooks = createdBooks.filter((book) => book.id !== normalizedId)
  updatedBooksById.delete(normalizedId)
  deletedBookIds.add(normalizedId)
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
