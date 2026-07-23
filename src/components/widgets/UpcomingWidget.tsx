import { useMemo } from 'react'
import { CalendarClock, AlertTriangle } from 'lucide-react'
import { format, isToday, isTomorrow, startOfDay } from 'date-fns'
import { useBoardData } from '../../contexts/BoardDataContext'
import { WidgetCard } from './WidgetCard'
import type { Task } from '../../types'

const MAX_VISIBLE = 15

function dateKeyFor(task: Task): string {
  const anchor = task.start_time ?? (task.due_date ? `${task.due_date}T00:00:00` : null)
  return anchor ? format(startOfDay(new Date(anchor)), 'yyyy-MM-dd') : ''
}

/** Timed tasks sort by their actual time; all-day (due-date-only) tasks fall to the end of their day. */
function orderingKeyFor(task: Task): number {
  if (task.start_time) return new Date(task.start_time).getTime()
  return new Date(`${task.due_date}T23:59:59`).getTime()
}

function dayLabel(dateKey: string): { label: string; overdue: boolean } {
  const date = new Date(`${dateKey}T00:00:00`)
  const overdue = date.getTime() < startOfDay(new Date()).getTime()
  if (overdue) return { label: 'Overdue', overdue: true }
  if (isToday(date)) return { label: 'Today', overdue: false }
  if (isTomorrow(date)) return { label: 'Tomorrow', overdue: false }
  return { label: format(date, 'EEE, MMM d'), overdue: false }
}

export function UpcomingWidget() {
  const { tasks } = useBoardData()

  const { groups, order, hiddenCount } = useMemo(() => {
    const scheduled = tasks
      .filter((t) => t.status !== 'done' && (t.due_date || t.start_time))
      .sort((a, b) => {
        const dateCompare = dateKeyFor(a).localeCompare(dateKeyFor(b))
        return dateCompare !== 0 ? dateCompare : orderingKeyFor(a) - orderingKeyFor(b)
      })

    const visible = scheduled.slice(0, MAX_VISIBLE)
    const byDate = new Map<string, Task[]>()
    const dateOrder: string[] = []
    for (const task of visible) {
      const key = dateKeyFor(task)
      if (!byDate.has(key)) {
        byDate.set(key, [])
        dateOrder.push(key)
      }
      byDate.get(key)!.push(task)
    }

    return { groups: byDate, order: dateOrder, hiddenCount: Math.max(0, scheduled.length - visible.length) }
  }, [tasks])

  return (
    <WidgetCard title="Day Planner" icon={<CalendarClock size={13} style={{ color: 'var(--color-primary)' }} />}>
      {order.length === 0 ? (
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          Nothing scheduled — set a due date or time of day on a task to see it here, ordered like a day-by-day
          calendar.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {order.map((dateKey) => {
            const { label, overdue } = dayLabel(dateKey)
            return (
              <div key={dateKey}>
                <div className="mb-1 flex items-center gap-1">
                  {overdue && <AlertTriangle size={11} style={{ color: 'var(--color-danger)' }} />}
                  <h4
                    className="text-[11px] font-bold uppercase tracking-wide"
                    style={{ color: overdue ? 'var(--color-danger)' : 'var(--color-text-muted)' }}
                  >
                    {label}
                  </h4>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {groups.get(dateKey)!.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate" style={{ color: 'var(--color-text)' }}>
                        {t.title}
                      </span>
                      {t.start_time ? (
                        <span className="shrink-0 text-[11px] font-medium" style={{ color: 'var(--color-accent)' }}>
                          {new Date(t.start_time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                        </span>
                      ) : (
                        <span className="shrink-0 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                          All day
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
          {hiddenCount > 0 && (
            <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              +{hiddenCount} more scheduled — resize this widget or check the board to see the rest.
            </p>
          )}
        </div>
      )}
    </WidgetCard>
  )
}
