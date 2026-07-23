import { useMemo } from 'react'
import { BarChart3 } from 'lucide-react'
import { useBoardData } from '../../contexts/BoardDataContext'
import { getDueUrgency } from '../board/dueDate'
import { WidgetCard } from './WidgetCard'

function Stat({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-[var(--radius-sm)] p-2.5" style={{ background: 'var(--color-bg)' }}>
      <span className="text-lg font-bold" style={{ color: color ?? 'var(--color-text)' }}>
        {value}
      </span>
      <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
        {label}
      </span>
    </div>
  )
}

export function StatsWidget() {
  const { tasks } = useBoardData()

  const stats = useMemo(() => {
    const total = tasks.length
    const done = tasks.filter((t) => t.status === 'done').length
    const overdue = tasks.filter((t) => getDueUrgency(t.due_date) === 'overdue' && t.status !== 'done').length
    const pct = total === 0 ? 0 : Math.round((done / total) * 100)
    return { total, done, overdue, pct }
  }, [tasks])

  return (
    <WidgetCard title="Board Summary" icon={<BarChart3 size={13} style={{ color: 'var(--color-primary)' }} />}>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Total tasks" value={stats.total} />
        <Stat label="Completed" value={stats.done} color="var(--color-success)" />
        <Stat label="Overdue" value={stats.overdue} color={stats.overdue > 0 ? 'var(--color-danger)' : undefined} />
        <Stat label="Completion" value={`${stats.pct}%`} color="var(--color-primary)" />
      </div>
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--color-border)' }}>
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${stats.pct}%`, background: 'var(--color-primary)' }}
        />
      </div>
    </WidgetCard>
  )
}
