export const LIBRARY_TIME_ZONE = 'Asia/Colombo'

const OPEN_MINUTES = 9 * 60
const CLOSE_MINUTES = 18 * 60

const COLOMBO_CLOCK_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: LIBRARY_TIME_ZONE,
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Computes an ISO timestamp string offset by the given number of days. */
export const addDaysIso = (fromDate: Date = new Date(), days: number = 0): string => {
  const result = new Date(fromDate.getTime())
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString()
}

/** Formats an ISO date string as a readable calendar date in the viewer's local timezone (or an explicit override). */
export const formatDisplayDate = (isoDate: string, timeZone?: string): string => {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    ...(timeZone ? { timeZone } : {}),
  }).format(parsed)
}

/** Returns true during Colombo library desk hours (Monday–Saturday, 9:00 AM–6:00 PM Asia/Colombo). */
export const isLibraryDeskOpen = (date: Date = new Date()): boolean => {
  const parts = COLOMBO_CLOCK_FORMATTER.formatToParts(date)
  const weekday = parts.find((part) => part.type === 'weekday')?.value
  if (!weekday || weekday === 'Sun') {
    return false
  }
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '0')
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '0')
  const minutes = hour * 60 + minute
  return minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES
}
