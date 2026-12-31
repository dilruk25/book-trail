import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Book } from '../types/book.ts'
import type { LoanRecord } from '../types/loan.ts'
import {
  bookToFormValues,
  createBook,
  deleteBook,
  fetchBooks,
  filterBooks,
  getBookById,
  getBookCatalogView,
  getBookGenres,
  getPaginationTokens,
  getRelatedBooks,
  paginateBooks,
  resetSimulatedBookMutations,
  sortBooks,
  updateBook,
  validateBookForm,
} from './bookService.ts'

const sampleBooks: Book[] = [
  {
    id: 'BK-001',
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'Self-help',
    description: 'A practical guide to building good habits.',
    publishedYear: 2018,
    totalCopies: 5,
    availableCopies: 3,
    rating: 4.8,
    isbn: '978-0735211292',
  },
  {
    id: 'BK-002',
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    genre: 'Fiction',
    description: 'A young shepherd travels in search of his personal legend.',
    publishedYear: 1988,
    totalCopies: 4,
    availableCopies: 0,
    rating: 4.6,
    isbn: '978-0062315007',
  },
  {
    id: 'BK-003',
    title: 'Deep Work',
    author: 'Cal Newport',
    genre: 'Self-help',
    description: 'Rules for focused success in a distracted world.',
    publishedYear: 2016,
    totalCopies: 3,
    availableCopies: 2,
    rating: 4.5,
  },
]

const buildManyBooks = (count: number): Book[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `BK-${String(index + 1).padStart(3, '0')}`,
    title: `Book ${String(index + 1).padStart(2, '0')}`,
    author: `Author ${index + 1}`,
    genre: index % 2 === 0 ? 'Fiction' : 'Science',
    description: `Description ${index + 1}`,
    publishedYear: 2000 + index,
    totalCopies: 3,
    availableCopies: index % 3 === 0 ? 0 : 2,
    rating: Number((4.0 + (index % 5) * 0.2).toFixed(1)),
    isbn: `978-0000000${String(index + 1).padStart(2, '0')}`,
  }))

describe('bookService', () => {
  beforeEach(() => {
    resetSimulatedBookMutations()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
    resetSimulatedBookMutations()
  })

  describe('fetchBooks', () => {
    it('fetchBooks_whenRequestSucceeds_returnsBookCollection', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => sampleBooks,
      } as Response)

      const result = await fetchBooks()

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(result).toEqual(sampleBooks)
    })

    it('fetchBooks_whenServerReturnsError_throwsError', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: false,
        status: 500,
      } as Response)

      await expect(fetchBooks()).rejects.toThrow('Failed to load books (500)')
    })

    it('fetchBooks_whenNetworkFails_throwsError', async () => {
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'))

      await expect(fetchBooks()).rejects.toThrow('Network error')
    })

    it('fetchBooks_whenResponseIsNotArray_throwsError', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => ({ books: sampleBooks }),
      } as Response)

      await expect(fetchBooks()).rejects.toThrow('Invalid books data format')
    })

    it('fetchBooks_whenArrayContainsInvalidBookRecord_throwsError', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => [{ id: 'BK-BAD', title: 'Incomplete record' }],
      } as Response)

      await expect(fetchBooks()).rejects.toThrow('Invalid books data format')
    })

    it('fetchBooks_whenRecordViolatesDomainBounds_throwsError', async () => {
      const invalidCases = [
        { ...sampleBooks[0], id: '   ' },
        { ...sampleBooks[0], totalCopies: 0, availableCopies: 0 },
        { ...sampleBooks[0], totalCopies: 2, availableCopies: 3 },
        { ...sampleBooks[0], rating: 5.5 },
      ]

      for (const invalidBook of invalidCases) {
        vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
          ok: true,
          json: async () => [invalidBook],
        } as Response)

        await expect(fetchBooks()).rejects.toThrow('Invalid books data format')
      }
    })

    it('fetchBooks_whenBaseUrlIsConfigured_requestsPublicDataPath', async () => {
      vi.stubEnv('BASE_URL', '/book-trail/')
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => sampleBooks,
      } as Response)

      await fetchBooks()

      expect(fetchMock).toHaveBeenCalledWith('/book-trail/data/books.json', { signal: undefined })
    })

    it('fetchBooks_whenBaseUrlHasNoTrailingSlash_normalizesPublicDataPath', async () => {
      vi.stubEnv('BASE_URL', '/book-trail')
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => sampleBooks,
      } as Response)

      await fetchBooks()

      expect(fetchMock).toHaveBeenCalledWith('/book-trail/data/books.json', { signal: undefined })
    })

    it('fetchBooks_whenSignalProvided_passesAbortSignalToFetch', async () => {
      const controller = new AbortController()
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => sampleBooks,
      } as Response)

      await fetchBooks(controller.signal)

      expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { signal: controller.signal })
    })
  })

  describe('getBookById', () => {
    it('getBookById_whenIdExists_returnsMatchingBook', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => sampleBooks,
      } as Response)

      const book = await getBookById('BK-002')

      expect(book).toEqual(sampleBooks[1])
    })

    it('getBookById_whenIdUnknown_returnsNull', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => sampleBooks,
      } as Response)

      const book = await getBookById('BK-999')

      expect(book).toBeNull()
    })

    it('getBookById_whenIdBlank_returnsNullWithoutFetching', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch')

      const book = await getBookById('   ')

      expect(book).toBeNull()
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('getBookById_whenRequestFails_propagatesErrorAndPassesSignal', async () => {
      const controller = new AbortController()
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: false,
        status: 503,
      } as Response)

      await expect(getBookById('BK-001', controller.signal)).rejects.toThrow(
        'Failed to load books (503)',
      )
      expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { signal: controller.signal })
    })
  })

  describe('getBookGenres', () => {
    it('getBookGenres_whenBooksProvided_returnsSortedUniqueGenresWithAllPrefix', () => {
      expect(getBookGenres(sampleBooks)).toEqual(['All', 'Fiction', 'Self-help'])
    })

    it('getBookGenres_whenBooksEmpty_returnsOnlyAll', () => {
      expect(getBookGenres([])).toEqual(['All'])
    })
  })

  describe('filterBooks', () => {
    it('filterBooks_whenGenreIsAllAndQueryEmpty_returnsAllBooks', () => {
      const result = filterBooks(sampleBooks, { searchQuery: '', selectedGenre: 'All' })
      expect(result).toHaveLength(3)
    })

    it('filterBooks_whenQueryMatchesTitleCaseInsensitively_returnsMatchingBooks', () => {
      const result = filterBooks(sampleBooks, { searchQuery: 'alchemist', selectedGenre: 'All' })
      expect(result.map((b) => b.id)).toEqual(['BK-002'])
    })

    it('filterBooks_whenQueryMatchesAuthorWithWhitespace_returnsMatchingBooks', () => {
      const result = filterBooks(sampleBooks, {
        searchQuery: '  james clear  ',
        selectedGenre: 'All',
      })
      expect(result.map((b) => b.id)).toEqual(['BK-001'])
    })

    it('filterBooks_whenQueryMatchesIsbn_returnsMatchingBooks', () => {
      const result = filterBooks(sampleBooks, {
        searchQuery: '978-0062315007',
        selectedGenre: 'All',
      })
      expect(result.map((b) => b.id)).toEqual(['BK-002'])
    })

    it('filterBooks_whenGenreSelected_returnsBooksInGenre', () => {
      const result = filterBooks(sampleBooks, { searchQuery: '', selectedGenre: 'Self-help' })
      expect(result.map((b) => b.id)).toEqual(['BK-001', 'BK-003'])
    })

    it('filterBooks_whenSearchAndGenreCombined_returnsIntersection', () => {
      const result = filterBooks(sampleBooks, {
        searchQuery: 'deep',
        selectedGenre: 'Self-help',
      })
      expect(result.map((b) => b.id)).toEqual(['BK-003'])
    })

    it('filterBooks_whenAvailabilityIsAvailable_returnsBooksWithCopies', () => {
      const result = filterBooks(sampleBooks, {
        searchQuery: '',
        selectedGenre: 'All',
        availability: 'available',
      })
      expect(result.map((b) => b.id)).toEqual(['BK-001', 'BK-003'])
    })

    it('filterBooks_whenAvailabilityIsOnLoan_returnsBooksWithZeroCopies', () => {
      const result = filterBooks(sampleBooks, {
        searchQuery: '',
        selectedGenre: 'All',
        availability: 'on-loan',
      })
      expect(result.map((b) => b.id)).toEqual(['BK-002'])
    })

    it('filterBooks_whenAllCriteriaCombined_returnsIntersection', () => {
      const result = filterBooks(sampleBooks, {
        searchQuery: 'atomic',
        selectedGenre: 'Self-help',
        availability: 'available',
      })
      expect(result.map((b) => b.id)).toEqual(['BK-001'])
    })
  })

  describe('sortBooks', () => {
    it('sortBooks_whenRecommended_preservesInputOrderWithoutMutating', () => {
      const input = [sampleBooks[1], sampleBooks[0], sampleBooks[2]]
      const result = sortBooks(input, 'recommended')

      expect(result.map((b) => b.id)).toEqual(['BK-002', 'BK-001', 'BK-003'])
      expect(result).not.toBe(input)
    })

    it('sortBooks_whenTitleAsc_sortsByTitleThenId', () => {
      const tieBooks: Book[] = [
        { ...sampleBooks[0], id: 'BK-010', title: 'Same Title' },
        { ...sampleBooks[1], id: 'BK-002', title: 'Same Title' },
        { ...sampleBooks[2], id: 'BK-003', title: 'Alpha' },
      ]

      const result = sortBooks(tieBooks, 'title-asc')
      expect(result.map((b) => b.id)).toEqual(['BK-003', 'BK-002', 'BK-010'])
    })

    it('sortBooks_whenRatingDesc_sortsByRatingDescThenTitleAsc', () => {
      const tieBooks: Book[] = [
        { ...sampleBooks[0], id: 'BK-001', title: 'Zebra', rating: 4.8 },
        { ...sampleBooks[1], id: 'BK-002', title: 'Alpha', rating: 4.8 },
        { ...sampleBooks[2], id: 'BK-003', title: 'Beta', rating: 4.9 },
      ]

      const result = sortBooks(tieBooks, 'rating-desc')
      expect(result.map((b) => b.id)).toEqual(['BK-003', 'BK-002', 'BK-001'])
    })

    it('sortBooks_whenNewest_sortsByPublishedYearDescThenTitleAsc', () => {
      const tieBooks: Book[] = [
        { ...sampleBooks[0], id: 'BK-001', title: 'Zebra', publishedYear: 2020 },
        { ...sampleBooks[1], id: 'BK-002', title: 'Alpha', publishedYear: 2020 },
        { ...sampleBooks[2], id: 'BK-003', title: 'Beta', publishedYear: 2023 },
      ]

      const result = sortBooks(tieBooks, 'newest')
      expect(result.map((b) => b.id)).toEqual(['BK-003', 'BK-002', 'BK-001'])
    })
  })

  describe('paginateBooks', () => {
    it('paginateBooks_whenEmpty_returnsZeroBoundsAndPageOne', () => {
      expect(paginateBooks([], 2, 6)).toEqual({
        items: [],
        currentPage: 1,
        totalPages: 1,
        startIndex: 0,
        endIndex: 0,
      })
    })

    it('paginateBooks_whenValidPage_slicesItemsAndComputesBounds', () => {
      const books = buildManyBooks(14)

      const page2 = paginateBooks(books, 2, 6)
      expect(page2.currentPage).toBe(2)
      expect(page2.totalPages).toBe(3)
      expect(page2.startIndex).toBe(7)
      expect(page2.endIndex).toBe(12)
      expect(page2.items).toHaveLength(6)
      expect(page2.items[0].id).toBe('BK-007')

      const page3 = paginateBooks(books, 3, 6)
      expect(page3.currentPage).toBe(3)
      expect(page3.startIndex).toBe(13)
      expect(page3.endIndex).toBe(14)
      expect(page3.items).toHaveLength(2)
    })

    it('paginateBooks_whenPageOutOfRange_clampsCurrentPage', () => {
      const books = buildManyBooks(8)

      expect(paginateBooks(books, 0, 6).currentPage).toBe(1)
      expect(paginateBooks(books, -5, 6).currentPage).toBe(1)
      expect(paginateBooks(books, 99, 6).currentPage).toBe(2)
    })

    it('paginateBooks_whenPageSizeInvalid_defaultsToSix', () => {
      const books = buildManyBooks(8)

      const result = paginateBooks(books, 1, 0)
      expect(result.items).toHaveLength(6)
      expect(result.totalPages).toBe(2)
    })
  })

  describe('getPaginationTokens', () => {
    it('getPaginationTokens_whenSinglePage_returnsEmptyArray', () => {
      expect(getPaginationTokens(1, 1)).toEqual([])
      expect(getPaginationTokens(1, 0)).toEqual([])
    })

    it('getPaginationTokens_whenSevenOrFewerPages_returnsAllPages', () => {
      expect(getPaginationTokens(2, 5)).toEqual([1, 2, 3, 4, 5])
      expect(getPaginationTokens(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
    })

    it('getPaginationTokens_whenMoreThanSevenPages_returnsEllipsisWindow', () => {
      expect(getPaginationTokens(1, 10)).toEqual([1, 2, 3, 4, 'ellipsis', 10])
      expect(getPaginationTokens(3, 10)).toEqual([1, 2, 3, 4, 'ellipsis', 10])
      expect(getPaginationTokens(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10])
      expect(getPaginationTokens(8, 10)).toEqual([1, 'ellipsis', 7, 8, 9, 10])
      expect(getPaginationTokens(10, 10)).toEqual([1, 'ellipsis', 7, 8, 9, 10])
      expect(getPaginationTokens(99, 10)).toEqual([1, 'ellipsis', 7, 8, 9, 10])
    })
  })

  describe('getBookCatalogView', () => {
    it('getBookCatalogView_composesFilteringSortingPaginationAndGenres', () => {
      const books = buildManyBooks(15)

      const view = getBookCatalogView(books, {
        searchQuery: '',
        selectedGenre: 'Fiction',
        availability: 'available',
        sortBy: 'title-asc',
        currentPage: 99,
        pageSize: 3,
      })

      expect(view.genres).toEqual(['All', 'Fiction', 'Science'])
      expect(view.totalCatalogCount).toBe(15)
      expect(view.totalFilteredCount).toBe(5)
      expect(view.totalPages).toBe(2)
      expect(view.currentPage).toBe(2)
      expect(view.startIndex).toBe(4)
      expect(view.endIndex).toBe(5)
      expect(view.items).toHaveLength(2)
      expect(view.paginationTokens).toEqual([1, 2])
    })
  })

  describe('getRelatedBooks', () => {
    it('getRelatedBooks_prioritizesSameGenreAndHighestRatingExcludingTarget', () => {
      const catalog: Book[] = [
        sampleBooks[0],
        sampleBooks[1],
        sampleBooks[2],
        { ...sampleBooks[0], id: 'BK-004', title: 'Mindset', genre: 'Self-help', rating: 4.9 },
        { ...sampleBooks[1], id: 'BK-005', title: 'Dune', genre: 'Sci-Fi', rating: 5.0 },
      ]

      const related = getRelatedBooks(catalog, sampleBooks[0], 3)

      expect(related.map((b) => b.id)).toEqual(['BK-004', 'BK-003', 'BK-005'])
    })

    it('getRelatedBooks_whenNoOtherBooksExist_returnsEmptyArray', () => {
      expect(getRelatedBooks([sampleBooks[0]], sampleBooks[0], 3)).toEqual([])
    })
  })

  describe('validateBookForm', () => {
    it('accepts valid required and optional fields and normalizes parsedInput', () => {
      const result = validateBookForm({
        title: '  Dune  ',
        author: '  Frank Herbert  ',
        genre: '  Science Fiction  ',
        description: '  A desert epic.  ',
        publishedYear: '1965',
        totalCopies: '5',
        availableCopies: '3',
        rating: '4.8',
        isbn: '978-0441172719',
        coverImage: '/covers/dune.jpg',
      })

      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual({})
      expect(result.parsedInput).toEqual({
        title: 'Dune',
        author: 'Frank Herbert',
        genre: 'Science Fiction',
        description: 'A desert epic.',
        publishedYear: 1965,
        totalCopies: 5,
        availableCopies: 3,
        rating: 4.8,
        isbn: '978-0441172719',
        coverImage: '/covers/dune.jpg',
      })
    })

    it('reports field-level errors for missing, out-of-range, and inconsistent inputs', () => {
      const nextYear = new Date().getFullYear() + 1
      const result = validateBookForm(
        {
          title: '   ',
          author: '',
          genre: '',
          description: '',
          publishedYear: String(nextYear),
          totalCopies: '1',
          availableCopies: '3',
          rating: '5.5',
          isbn: 'not-an-isbn',
          coverImage: 'ftp://invalid.example/cover.png',
        },
        { minTotalCopies: 2 },
      )

      expect(result.isValid).toBe(false)
      expect(result.errors.title).toBe('Book title is required.')
      expect(result.errors.author).toBe('Author name is required.')
      expect(result.errors.genre).toBe('Genre is required.')
      expect(result.errors.description).toBe('Description is required.')
      expect(result.errors.publishedYear).toContain('Published year must be between 1450')
      expect(result.errors.totalCopies).toBe('Total copies cannot be less than 2 active loans.')
      expect(result.errors.availableCopies).toBe('Available copies cannot exceed total copies.')
      expect(result.errors.rating).toBe('Rating must be between 0 and 5.')
      expect(result.errors.isbn).toBe('Enter a valid 10- or 13-digit ISBN.')
      expect(result.errors.coverImage).toBe('Enter a valid image URL (https://...) or / path.')

      const protocolRelative = validateBookForm({
        title: 'Dune',
        author: 'Frank Herbert',
        genre: 'Science Fiction',
        description: 'Desert planet.',
        publishedYear: '1965',
        totalCopies: '3',
        availableCopies: '2',
        rating: '4.7',
        isbn: '',
        coverImage: '//evil.example/cover.png',
      })
      expect(protocolRelative.isValid).toBe(false)
      expect(protocolRelative.errors.coverImage).toBe(
        'Enter a valid image URL (https://...) or / path.',
      )
    })

    it('maps a Book to controlled form values via bookToFormValues', () => {
      expect(bookToFormValues(sampleBooks[0])).toEqual({
        title: 'Atomic Habits',
        author: 'James Clear',
        genre: 'Self-help',
        description: 'A practical guide to building good habits.',
        publishedYear: '2018',
        totalCopies: '5',
        availableCopies: '3',
        rating: '4.8',
        isbn: '978-0735211292',
        coverImage: '',
      })
    })
  })

  describe('simulated CRUD overlay', () => {
    const activeLoan: LoanRecord = {
      id: 'LN-1',
      bookId: 'BK-001',
      userId: 'USR-1',
      bookTitle: 'Atomic Habits',
      bookAuthor: 'James Clear',
      bookGenre: 'Self-help',
      borrowedAt: '2026-11-10T12:00:00.000Z',
      dueDate: '2026-11-24T12:00:00.000Z',
      status: 'active',
    }

    it('creates, updates, and deletes books in memory without mutating source JSON', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => sampleBooks,
      } as Response)

      const initial = await fetchBooks()
      expect(initial).toHaveLength(3)

      const created = await createBook({
        title: 'Project Hail Mary',
        author: 'Andy Weir',
        genre: 'Science Fiction',
        description: 'An astronaut wakes up alone on a spaceship.',
        publishedYear: 2021,
        totalCopies: 4,
        availableCopies: 4,
        rating: 4.9,
        isbn: '978-0593135204',
      })
      expect(created.id).toBe('BK-004')

      const afterCreate = await fetchBooks()
      expect(afterCreate[0].id).toBe('BK-004')
      expect(afterCreate).toHaveLength(4)

      const updated = await updateBook('BK-004', {
        title: 'Project Hail Mary (Revised)',
        author: 'Andy Weir',
        genre: 'Science Fiction',
        description: 'Updated edition summary.',
        publishedYear: 2021,
        totalCopies: 6,
        availableCopies: 5,
        rating: 4.9,
      })
      expect(updated.id).toBe('BK-004')
      expect((await getBookById('BK-004'))?.title).toBe('Project Hail Mary (Revised)')

      await deleteBook('BK-002')
      const afterDelete = await fetchBooks()
      expect(afterDelete.some((book) => book.id === 'BK-002')).toBe(false)
      expect(await getBookById('BK-002')).toBeNull()

      resetSimulatedBookMutations()
      expect(await fetchBooks()).toHaveLength(3)
    })

    it('blocks deleting or under-allocating books with active loans', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => sampleBooks,
      } as Response)
      await fetchBooks()

      await expect(deleteBook('BK-001', [activeLoan])).rejects.toThrow(
        'Cannot delete this book while it has active loans.',
      )

      await expect(
        updateBook(
          'BK-001',
          {
            title: 'Atomic Habits',
            author: 'James Clear',
            genre: 'Self-help',
            description: 'A practical guide.',
            publishedYear: 2018,
            totalCopies: 0,
            availableCopies: 0,
            rating: 4.8,
          },
          [activeLoan],
        ),
      ).rejects.toThrow()

      await expect(
        updateBook(
          'BK-001',
          {
            title: 'Atomic Habits',
            author: 'James Clear',
            genre: 'Self-help',
            description: 'A practical guide.',
            publishedYear: 2018,
            totalCopies: 1,
            availableCopies: 1,
            rating: 4.8,
          },
          [activeLoan, { ...activeLoan, id: 'LN-2', userId: 'USR-2' }],
        ),
      ).rejects.toThrow('Total copies cannot be less than 2 active loans.')
    })

    it('rejects updating or deleting unknown IDs before the catalog has been fetched', async () => {
      resetSimulatedBookMutations()

      await expect(
        updateBook('FAKE-ID', {
          title: 'Ghost Book',
          author: 'Unknown',
          genre: 'Fiction',
          description: 'Should not exist.',
          publishedYear: 2020,
          totalCopies: 1,
          availableCopies: 1,
          rating: 4,
        }),
      ).rejects.toThrow('Book could not be found.')

      await expect(deleteBook('FAKE-ID')).rejects.toThrow('Book could not be found.')
    })
  })
})
