import { ArrowUp, ArrowDown, Minus } from 'lucide-react'
import type { TaskPriority } from '../../types'

const CONFIG: Record<TaskPriority, { color: string; icon: typeof ArrowUp; label: string }> = {
  high: { color: 'var(--color-danger)', icon: ArrowUp, label: 'High' },
  normal: { color: 'var(--color-text-muted)', icon: Minus, label: 'Normal' },
  low: { color: 'var(--color-accent)', icon: ArrowDown, label: 'Low' },
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const { color, icon: Icon, label } = CONFIG[priority]
  return (
    <span className="inline-flex items-center gap-0.5 text-[11px] font-medium" style={{ color }}>
      <Icon size={12} /> {label}
    </span>
  )
}
