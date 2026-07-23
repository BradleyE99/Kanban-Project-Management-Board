import { useMemo } from 'react'
import { CalendarClock } from 'lucide-react'
import { useBoardData } from '../../contexts/BoardDataContext'
import { WidgetCard } from './WidgetCard'
import { DueDateBadge } from '../board/DueDateBadge'

export function UpcomingWidget() {
  const { tasks } = useBoardData()

  const upcoming = useMemo(() => {
    return tasks
      .filter((t) => t.status !== 'done' && (t.due_date || t.start_time))
      .sort((a, b) => {
        const aTime = a.start_time ? new Date(a.start_time).getTime() : new Date(`${a.due_date}T23:59:59`).getTime()
        const bTime = b.start_time ? new Date(b.start_time).getTime() : new Date(`${b.due_date}T23:59:59`).getTime()
        return aTime - bTime
      })
      .slice(0, 6)
  }, [tasks])

  return (
    <WidgetCard title="Upcoming" icon={<CalendarClock size={13} style={{ color: 'var(--color-primary)' }} />}>
      {upcoming.length === 0 ? (
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          Nothing scheduled — add a due date or time block to a task.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {upcoming.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-2 text-sm">
              <span className="truncate" style={{ color: 'var(--color-text)' }}>
                {t.title}
              </span>
              {t.start_time ? (
                <span className="shrink-0 text-[11px] font-medium" style={{ color: 'var(--color-accent)' }}>
                  {new Date(t.start_time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                </span>
              ) : (
                <DueDateBadge dueDate={t.due_date} />
              )}
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  )
}
