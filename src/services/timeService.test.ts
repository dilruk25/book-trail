import { afterEach, describe, expect, it, vi } from 'vitest'
import { addDaysIso, formatDisplayDate, isLibraryDeskOpen } from './timeService.ts'

describe('timeService', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('adds days to a date and returns an ISO string without mutating the source', () => {
    const start = new Date('2026-11-15T12:00:00.000Z')
    const dueIso = addDaysIso(start, 14)

    expect(start.toISOString()).toBe('2026-11-15T12:00:00.000Z')
    expect(dueIso).toBe('2026-11-29T12:00:00.000Z')
  })

  it('converts display dates into the viewer local timezone across regions and falls back cleanly on invalid input', () => {
    const timestamp = '2026-12-31T21:37:00.000Z'

    vi.stubEnv('TZ', 'Asia/Colombo')
    expect(formatDisplayDate(timestamp)).toBe('January 1, 2027')
    expect(formatDisplayDate(addDaysIso(new Date(timestamp), 14))).toBe('January 15, 2027')

    vi.stubEnv('TZ', 'America/New_York')
    expect(formatDisplayDate(timestamp)).toBe('December 31, 2026')
    expect(formatDisplayDate(addDaysIso(new Date(timestamp), 14))).toBe('January 14, 2027')

    expect(formatDisplayDate(timestamp, 'Europe/London')).toBe('December 31, 2026')
    expect(formatDisplayDate(timestamp, 'Asia/Tokyo')).toBe('January 1, 2027')
    expect(formatDisplayDate('not-a-date')).toBe('not-a-date')
  })

  it('evaluates Colombo desk hours independently of the viewer timezone', () => {
    vi.stubEnv('TZ', 'America/New_York')

    expect(isLibraryDeskOpen(new Date('2026-12-21T03:30:00Z'))).toBe(true) // Mon 09:00 Asia/Colombo
    expect(isLibraryDeskOpen(new Date('2026-12-26T12:29:00Z'))).toBe(true) // Sat 17:59 Asia/Colombo
    expect(isLibraryDeskOpen(new Date('2026-12-26T12:30:00Z'))).toBe(false) // Sat 18:00 Asia/Colombo
    expect(isLibraryDeskOpen(new Date('2026-12-20T05:30:00Z'))).toBe(false) // Sun 11:00 Asia/Colombo
  })
})
