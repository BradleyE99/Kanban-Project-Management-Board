export type DueUrgency = 'overdue' | 'soon' | 'normal' | null

/** Derived entirely client-side from due_date — no schema support needed. */
export function getDueUrgency(dueDate: string | null): DueUrgency {
  if (!dueDate) return null
  const due = new Date(`${dueDate}T23:59:59`)
  const now = new Date()
  const diffMs = due.getTime() - now.getTime()
  const hours48 = 1000 * 60 * 60 * 48

  if (diffMs < 0) return 'overdue'
  if (diffMs <= hours48) return 'soon'
  return 'normal'
}

export function formatDueDate(dueDate: string) {
  const due = new Date(`${dueDate}T00:00:00`)
  return due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
