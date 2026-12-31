import type { AuthUser, UserRole } from '../types/auth.ts'
import type { Book } from '../types/book.ts'
import type { LoanRecord } from '../types/loan.ts'
import type {
  AdminActivityItem,
  GenreBreakdownItem,
  Member,
  MemberActivityRecord,
  MemberFilterCriteria,
  MemberStatus,
} from '../types/member.ts'

interface MemberSessionOverlay {
  lastLoginAt: string | null
  loginCount: number
}

let registeredMembers: Member[] = []
let activityByUserId = new Map<string, MemberSessionOverlay>()

const getMembersDataUrl = (): string => {
  const baseUrl = import.meta.env.BASE_URL || '/'
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
  return `${normalizedBase}data/members.json`
}

const isUserRole = (value: unknown): value is UserRole => value === 'member' || value === 'admin'

const isMemberStatus = (value: unknown): value is MemberStatus =>
  value === 'active' || value === 'inactive'

const isOptionalString = (value: unknown): value is string | undefined =>
  value === undefined || typeof value === 'string'

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

const isMemberRecord = (value: unknown): value is Member => {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    isNonEmptyString(candidate.id) &&
    isNonEmptyString(candidate.name) &&
    isNonEmptyString(candidate.email) &&
    isOptionalString(candidate.username) &&
    isUserRole(candidate.role) &&
    typeof candidate.joinedAt === 'string' &&
    !Number.isNaN(Date.parse(candidate.joinedAt)) &&
    isMemberStatus(candidate.status)
  )
}

const mergeMemberActivity = (baseMembers: Member[]): MemberActivityRecord[] => {
  const seenIds = new Set<string>()
  const merged: MemberActivityRecord[] = []

  const append = (member: Member) => {
    if (seenIds.has(member.id)) {
      return
    }
    seenIds.add(member.id)
    const overlay = activityByUserId.get(member.id)
    merged.push({
      ...member,
      lastLoginAt: overlay?.lastLoginAt ?? null,
      loginCount: overlay?.loginCount ?? 0,
    })
  }

  // Newly registered members appear first so admins spot fresh sign-ups immediately.
  registeredMembers.forEach(append)
  baseMembers.forEach(append)

  return merged
}

/** Resets in-memory registered members and login activity tracking (intended for test isolation). */
export const resetSimulatedMemberState = (): void => {
  registeredMembers = []
  activityByUserId = new Map()
}

/** Records a successful simulated sign-in in session memory for admin member tracking. */
export const recordMemberLogin = (
  user: AuthUser,
  timestamp: string = new Date().toISOString(),
): void => {
  const current = activityByUserId.get(user.id)
  activityByUserId.set(user.id, {
    lastLoginAt: timestamp,
    loginCount: (current?.loginCount ?? 0) + 1,
  })
}

/** Registers a newly created member profile in session memory and records their initial sign-in. */
export const registerMemberRecord = (
  user: AuthUser,
  joinedAt: string = new Date().toISOString(),
): void => {
  const existingIndex = registeredMembers.findIndex((member) => member.id === user.id)
  const record: Member = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    joinedAt,
    status: 'active',
  }

  if (existingIndex === -1) {
    registeredMembers = [record, ...registeredMembers]
  } else {
    registeredMembers = registeredMembers.map((member) => (member.id === user.id ? record : member))
  }

  recordMemberLogin(user, joinedAt)
}

/** Fetches member profiles from public/data/members.json merged with session activity state. */
export const fetchMembers = async (signal?: AbortSignal): Promise<MemberActivityRecord[]> => {
  const response = await fetch(getMembersDataUrl(), { signal })
  if (!response.ok) {
    throw new Error(`Failed to load members (${response.status})`)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data) || !data.every(isMemberRecord)) {
    throw new Error('Invalid members data format')
  }

  return mergeMemberActivity(data)
}

/** Filters member records by search text (name, email, or ID) and orthogonal status, role, and session filters. */
export const filterMembers = (
  members: MemberActivityRecord[],
  { searchQuery, status, role, session }: MemberFilterCriteria,
  currentUserId?: string,
): MemberActivityRecord[] => {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  return members.filter((member) => {
    const matchesQuery =
      normalizedQuery === '' ||
      member.name.toLowerCase().includes(normalizedQuery) ||
      member.email.toLowerCase().includes(normalizedQuery) ||
      (member.username?.toLowerCase().includes(normalizedQuery) ?? false) ||
      member.id.toLowerCase().includes(normalizedQuery)

    const matchesStatus = status === 'all' || member.status === status
    const matchesRole = role === 'all' || member.role === role
    const isSignedIn = member.id === currentUserId
    const matchesSession =
      session === 'all' ||
      (session === 'signed-in' && isSignedIn) ||
      (session === 'not-signed-in' && !isSignedIn)

    return matchesQuery && matchesStatus && matchesRole && matchesSession
  })
}

/** Computes book and active-loan counts per genre, ordered for the Overview bar chart. */
export const getGenreBreakdown = (
  books: Book[],
  loans: LoanRecord[],
  limit = 5,
): GenreBreakdownItem[] => {
  const counts = new Map<string, GenreBreakdownItem>()

  for (const book of books) {
    const entry = counts.get(book.genre) ?? {
      genre: book.genre,
      bookCount: 0,
      activeLoanCount: 0,
    }
    entry.bookCount += 1
    counts.set(book.genre, entry)
  }

  for (const loan of loans) {
    if (loan.status !== 'active') {
      continue
    }
    const entry = counts.get(loan.bookGenre) ?? {
      genre: loan.bookGenre,
      bookCount: 0,
      activeLoanCount: 0,
    }
    entry.activeLoanCount += 1
    counts.set(loan.bookGenre, entry)
  }

  return Array.from(counts.values())
    .sort(
      (a, b) =>
        b.activeLoanCount - a.activeLoanCount ||
        b.bookCount - a.bookCount ||
        a.genre.localeCompare(b.genre),
    )
    .slice(0, Math.max(0, limit))
}

/** Builds a chronological feed of recent library activity from real loans, logins, and joins. */
export const getRecentActivity = (
  members: MemberActivityRecord[],
  loans: LoanRecord[],
  limit = 6,
): AdminActivityItem[] => {
  const memberNameById = new Map(members.map((member) => [member.id, member.name]))
  const items: AdminActivityItem[] = []

  for (const loan of loans) {
    const memberName = memberNameById.get(loan.userId) ?? loan.userId
    items.push({
      id: `loan-${loan.id}`,
      kind: 'loan',
      title: 'Book borrowed',
      detail: `${memberName} · ${loan.bookTitle}`,
      timestamp: loan.borrowedAt,
    })

    if (loan.status === 'returned' && loan.returnedAt) {
      items.push({
        id: `return-${loan.id}`,
        kind: 'return',
        title: 'Book returned',
        detail: `${memberName} · ${loan.bookTitle}`,
        timestamp: loan.returnedAt,
      })
    }
  }

  for (const member of members) {
    if (member.lastLoginAt) {
      items.push({
        id: `login-${member.id}-${member.loginCount}`,
        kind: 'login',
        title: 'Member signed in',
        detail: `${member.name} (${member.role})`,
        timestamp: member.lastLoginAt,
      })
    }

    items.push({
      id: `member-${member.id}`,
      kind: 'member',
      title: 'Member joined',
      detail: `${member.name} · ${member.email}`,
      timestamp: member.joinedAt,
    })
  }

  return items
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, Math.max(0, limit))
}
