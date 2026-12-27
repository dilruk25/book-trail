import type { PaginationToken } from '../types/book.ts'

export const DEFAULT_PAGE_SIZE = 6

export interface PaginatedResult<T> {
  items: T[]
  currentPage: number
  totalPages: number
  startIndex: number
  endIndex: number
}

/** Slices any list into a clamped page and computes 1-based range bounds. */
export const paginateItems = <T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number = DEFAULT_PAGE_SIZE,
): PaginatedResult<T> => {
  const flooredSize = Number.isFinite(pageSize) ? Math.floor(pageSize) : 0
  const safePageSize = flooredSize > 0 ? flooredSize : DEFAULT_PAGE_SIZE

  if (items.length === 0) {
    return {
      items: [],
      currentPage: 1,
      totalPages: 1,
      startIndex: 0,
      endIndex: 0,
    }
  }

  const totalPages = Math.max(1, Math.ceil(items.length / safePageSize))
  const flooredPage = Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1
  const currentPage = Math.min(Math.max(1, flooredPage), totalPages)
  const offset = (currentPage - 1) * safePageSize
  const sliced = items.slice(offset, offset + safePageSize)

  return {
    items: sliced,
    currentPage,
    totalPages,
    startIndex: offset + 1,
    endIndex: offset + sliced.length,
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
