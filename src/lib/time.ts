/** Local YYYY-MM-DD for today, matching what an <input type="date"> produces. */
export function todayDateInput(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Combine a date-input value (YYYY-MM-DD, defaulting to today) and a
 * time-input value (HH:mm) into an ISO timestamp for `start_time`.
 * Returns null when no time is set — a task can have a due date with no
 * specific time of day.
 */
export function combineDateAndTime(dateInput: string, timeInput: string): string | null {
  if (!timeInput) return null
  const date = dateInput || todayDateInput()
  const local = new Date(`${date}T${timeInput}:00`)
  if (Number.isNaN(local.getTime())) return null
  return local.toISOString()
}

/** Extract the HH:mm local time-of-day from a start_time timestamp, for populating a time input. */
export function timeInputFromTimestamp(timestamp: string | null): string {
  if (!timestamp) return ''
  const d = new Date(timestamp)
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}
