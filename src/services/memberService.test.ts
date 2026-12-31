import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Book } from '../types/book.ts'
import type { LoanRecord } from '../types/loan.ts'
import type { Member } from '../types/member.ts'
import {
  fetchMembers,
  filterMembers,
  getGenreBreakdown,
  getRecentActivity,
  recordMemberLogin,
  registerMemberRecord,
  resetSimulatedMemberState,
} from './memberService.ts'

const seedMembers: Member[] = [
  {
    id: 'ADM-1',
    name: 'Kamal Dassanayake',
    email: 'kamal24@gmail.com',
    username: 'kamaldassanayake24',
    role: 'admin',
    joinedAt: '2026-01-10T09:00:00.000Z',
    status: 'active',
  },
  {
    id: 'USR-1',
    name: 'Dilruk Jayasinghe',
    email: 'dilruk@gmail.com',
    role: 'member',
    joinedAt: '2026-03-14T10:30:00.000Z',
    status: 'active',
  },
  {
    id: 'USR-104',
    name: 'Ravindu Bandara',
    email: 'ravindu.bandara@booktrail.org',
    role: 'member',
    joinedAt: '2026-07-03T08:50:00.000Z',
    status: 'inactive',
  },
]

const sampleBooks: Book[] = [
  {
    id: 'BK-001',
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'Self-help',
    description: 'Build better habits.',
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
    description: 'A fable about dreams.',
    publishedYear: 1988,
    totalCopies: 4,
    availableCopies: 2,
    rating: 4.6,
  },
  {
    id: 'BK-003',
    title: 'Piranesi',
    author: 'Susanna Clarke',
    genre: 'Fiction',
    description: 'Infinite halls.',
    publishedYear: 2020,
    totalCopies: 2,
    availableCopies: 2,
    rating: 4.7,
  },
]

const sampleLoans: LoanRecord[] = [
  {
    id: 'LN-1',
    bookId: 'BK-001',
    userId: 'USR-1',
    bookTitle: 'Atomic Habits',
    bookAuthor: 'James Clear',
    bookGenre: 'Self-help',
    borrowedAt: '2026-11-20T12:00:00.000Z',
    dueDate: '2026-12-04T12:00:00.000Z',
    status: 'active',
  },
]

describe('memberService', () => {
  beforeEach(() => {
    resetSimulatedMemberState()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    resetSimulatedMemberState()
  })

  it('fetches members from JSON and merges in-memory registrations and sign-ins', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => seedMembers,
    } as Response)

    recordMemberLogin(
      { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
      '2026-12-20T10:00:00.000Z',
    )
    recordMemberLogin(
      { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
      '2026-12-21T10:00:00.000Z',
    )
    registerMemberRecord(
      { id: 'USR-2', name: 'Taylor Brooks', email: 'taylor@booktrail.org', role: 'member' },
      '2026-12-22T09:00:00.000Z',
    )

    const members = await fetchMembers()

    expect(members[0]).toMatchObject({
      id: 'USR-2',
      name: 'Taylor Brooks',
      loginCount: 1,
      lastLoginAt: '2026-12-22T09:00:00.000Z',
      status: 'active',
    })
    expect(members.find((m) => m.id === 'USR-1')).toMatchObject({
      loginCount: 2,
      lastLoginAt: '2026-12-21T10:00:00.000Z',
    })
    expect(members.find((m) => m.id === 'ADM-1')).toMatchObject({
      loginCount: 0,
      lastLoginAt: null,
    })
  })

  it('throws readable errors when member fetch fails or returns invalid data', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response)

    await expect(fetchMembers()).rejects.toThrow('Failed to load members (500)')

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [{ id: 'BAD' }],
    } as Response)

    await expect(fetchMembers()).rejects.toThrow('Invalid members data format')

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [{ ...seedMembers[0], name: '   ' }],
    } as Response)

    await expect(fetchMembers()).rejects.toThrow('Invalid members data format')

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [{ ...seedMembers[0], joinedAt: 'not-a-date' }],
    } as Response)

    await expect(fetchMembers()).rejects.toThrow('Invalid members data format')
  })

  it('filters members by query text and orthogonal status, role, and session filters', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => seedMembers,
    } as Response)

    const members = await fetchMembers()
    const base = { searchQuery: '', status: 'all', role: 'all', session: 'all' } as const

    expect(
      filterMembers(members, { ...base, searchQuery: 'dilruk' }, 'ADM-1').map((m) => m.id),
    ).toEqual(['USR-1'])
    expect(
      filterMembers(members, { ...base, searchQuery: 'kamaldassanayake24' }, 'ADM-1').map(
        (m) => m.id,
      ),
    ).toEqual(['ADM-1'])
    expect(
      filterMembers(members, { ...base, searchQuery: 'USR-104' }, 'ADM-1').map((m) => m.id),
    ).toEqual(['USR-104'])
    expect(
      filterMembers(members, { ...base, session: 'signed-in' }, 'ADM-1').map((m) => m.id),
    ).toEqual(['ADM-1'])
    expect(
      filterMembers(members, { ...base, session: 'not-signed-in' }, 'ADM-1').map((m) => m.id),
    ).toEqual(['USR-1', 'USR-104'])
    expect(
      filterMembers(members, { ...base, status: 'inactive' }, 'ADM-1').map((m) => m.id),
    ).toEqual(['USR-104'])
    expect(filterMembers(members, { ...base, role: 'admin' }, 'ADM-1').map((m) => m.id)).toEqual([
      'ADM-1',
    ])
    expect(
      filterMembers(members, { ...base, role: 'member', status: 'active' }, 'ADM-1').map(
        (m) => m.id,
      ),
    ).toEqual(['USR-1'])
  })

  it('computes genre breakdown prioritizing active loans and builds sorted activity feed', () => {
    const breakdown = getGenreBreakdown(sampleBooks, sampleLoans, 5)
    expect(breakdown).toEqual([
      { genre: 'Self-help', bookCount: 1, activeLoanCount: 1 },
      { genre: 'Fiction', bookCount: 2, activeLoanCount: 0 },
    ])

    const activity = getRecentActivity(
      [
        {
          ...seedMembers[1],
          lastLoginAt: '2026-12-25T10:00:00.000Z',
          loginCount: 1,
        },
      ],
      sampleLoans,
      3,
    )

    expect(activity.map((item) => item.kind)).toEqual(['login', 'loan', 'member'])
    expect(activity[1].detail).toBe('Dilruk Jayasinghe · Atomic Habits')
  })
})
