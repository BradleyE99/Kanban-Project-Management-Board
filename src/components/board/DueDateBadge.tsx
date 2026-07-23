import { Clock, AlertTriangle } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { getDueUrgency, formatDueDate } from './dueDate'

export function DueDateBadge({ dueDate }: { dueDate: string | null }) {
  if (!dueDate) return null
  const urgency = getDueUrgency(dueDate)
  const label = formatDueDate(dueDate)

  if (urgency === 'overdue') {
    return (
      <Badge bg="var(--color-danger)">
        <AlertTriangle size={11} /> Overdue · {label}
      </Badge>
    )
  }
  if (urgency === 'soon') {
    return (
      <Badge bg="var(--color-warning)" fg="#3a2a06">
        <Clock size={11} /> Due {label}
      </Badge>
    )
  }
  return (
    <Badge bg="var(--color-border)" fg="var(--color-text-muted)">
      <Clock size={11} /> {label}
    </Badge>
  )
}
