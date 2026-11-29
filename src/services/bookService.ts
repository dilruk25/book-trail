import booksUrl from '../data/books.json?url'
import type { Book } from '../types/book.ts'

export interface BookFilterCriteria {
  searchQuery: string
  selectedGenre: string
}

/** Fetches the book catalog from books.json. */
export const fetchBooks = async (signal?: AbortSignal): Promise<Book[]> => {
  const response = await fetch(booksUrl, { signal })
  if (!response.ok) {
    throw new Error(`Failed to load books (${response.status})`)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('Invalid books data format')
  }

  return data as Book[]
}

/** Returns sorted unique genres from the catalog prefixed with 'All'. */
export const getBookGenres = (books: Book[]): string[] => {
  const unique = Array.from(new Set(books.map((b) => b.genre))).sort()
  return ['All', ...unique]
}

/** Filters books by selected genre and case-insensitive title or author query. */
export const filterBooks = (
  books: Book[],
  { searchQuery, selectedGenre }: BookFilterCriteria,
): Book[] => {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  return books.filter((item) => {
    const matchesGenre = selectedGenre === 'All' || item.genre === selectedGenre
    const matchesQuery =
      normalizedQuery === '' ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.author.toLowerCase().includes(normalizedQuery)

    return matchesGenre && matchesQuery
  })
}
