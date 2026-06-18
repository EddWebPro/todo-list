// Pure date/time helpers for todo due dates. Storage format is ISO (UTC); the
// native <input type="datetime-local"> works in local time, so we convert at the
// boundary. No third-party date library — Intl + Date only.

const SOON_MS = 24 * 60 * 60 * 1000 // a due date within 24h reads as "soon"

const pad = (n: number) => String(n).padStart(2, '0')

/** ISO string → value for <input type="datetime-local"> (local 'YYYY-MM-DDTHH:mm'). */
export function isoToLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** <input type="datetime-local"> value → ISO (UTC) string, or null when empty. */
export function localInputToIso(local: string): string | null {
  if (!local) return null
  const d = new Date(local) // parsed in the local timezone
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString()
}

/** Human-readable due date for display (locale-aware). */
export function formatDue(iso: string, locale?: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export type DueStatus = 'none' | 'overdue' | 'soon' | 'normal'

/** Classify a due date relative to now (done tasks are never overdue/soon). */
export function dueStatus(
  iso: string | null,
  isDone: boolean,
  now: number = Date.now(),
): DueStatus {
  if (!iso) return 'none'
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return 'none'
  if (isDone) return 'normal'
  if (t < now) return 'overdue'
  if (t - now <= SOON_MS) return 'soon'
  return 'normal'
}
