export function dateKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const todayKey = () => dateKey(new Date())
export const nowIso = () => new Date().toISOString()

/** Reads YYYY-MM-DD as a local date (new Date(string) would read it as UTC). */
export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function isDateKey(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    dateKey(fromKey(value)) === value
  )
}

export function addDays(key: string, days: number): string {
  const d = fromKey(key)
  d.setDate(d.getDate() + days)
  return dateKey(d)
}

export function formatDate(value: string, style: 'long' | 'short' = 'short'): string {
  const d = isDateKey(value) ? fromKey(value) : new Date(value)
  return d.toLocaleDateString(
    undefined,
    style === 'long'
      ? { weekday: 'long', month: 'long', day: 'numeric' }
      : { month: 'short', day: 'numeric', year: 'numeric' }
  )
}

export function daysSince(value: string): number {
  const then = isDateKey(value) ? fromKey(value) : fromKey(dateKey(new Date(value)))
  return Math.round((fromKey(todayKey()).getTime() - then.getTime()) / 86_400_000)
}
