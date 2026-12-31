import { describe, expect, it } from 'vitest'
import { getPaginationTokens, paginateItems } from './paginationService.ts'

describe('paginationService', () => {
  it('returns empty bounds and page 1 for an empty list', () => {
    expect(paginateItems([], 3, 10)).toEqual({
      items: [],
      currentPage: 1,
      totalPages: 1,
      startIndex: 0,
      endIndex: 0,
    })
  })

  it('slices generic items and computes 1-based bounds', () => {
    const members = Array.from({ length: 23 }, (_, index) => `USR-${index + 1}`)

    expect(paginateItems(members, 1, 10)).toEqual({
      items: members.slice(0, 10),
      currentPage: 1,
      totalPages: 3,
      startIndex: 1,
      endIndex: 10,
    })

    expect(paginateItems(members, 3, 10)).toEqual({
      items: ['USR-21', 'USR-22', 'USR-23'],
      currentPage: 3,
      totalPages: 3,
      startIndex: 21,
      endIndex: 23,
    })
  })

  it('clamps out-of-range and non-finite page requests', () => {
    const items = ['a', 'b', 'c', 'd', 'e']

    expect(paginateItems(items, 0, 2).currentPage).toBe(1)
    expect(paginateItems(items, -4, 2).currentPage).toBe(1)
    expect(paginateItems(items, Number.NaN, 2).currentPage).toBe(1)
    expect(paginateItems(items, 99, 2).currentPage).toBe(3)
    expect(paginateItems(items, 2.9, 2).currentPage).toBe(2)
  })

  it('falls back to default page size of 6 when pageSize is invalid', () => {
    const items = Array.from({ length: 8 }, (_, index) => index + 1)
    const result = paginateItems(items, 1, 0)

    expect(result.items).toHaveLength(6)
    expect(result.totalPages).toBe(2)
    expect(result.endIndex).toBe(6)
  })

  it('builds compact ellipsis pagination tokens for large page counts', () => {
    expect(getPaginationTokens(1, 1)).toEqual([])
    expect(getPaginationTokens(2, 5)).toEqual([1, 2, 3, 4, 5])
    expect(getPaginationTokens(2, 10)).toEqual([1, 2, 3, 4, 'ellipsis', 10])
    expect(getPaginationTokens(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10])
    expect(getPaginationTokens(9, 10)).toEqual([1, 'ellipsis', 7, 8, 9, 10])
  })
})
