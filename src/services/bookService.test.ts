import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Book } from '../types/book.ts'
import { fetchBooks, filterBooks, getBookGenres } from './bookService.ts'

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

describe('bookService', () => {
  afterEach(() => {
    vi.restoreAllMocks()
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
  })
})
