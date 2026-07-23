import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Briefcase, Home, MessageSquare } from 'lucide-react'
import type { Task, Label, TeamMember } from '../../types'
import { DueDateBadge } from './DueDateBadge'
import { PriorityBadge } from './PriorityBadge'
import { Badge } from '../ui/Badge'

interface TaskCardProps {
  task: Task
  labels: Label[]
  assignees: TeamMember[]
  commentCount?: number
  onClick: () => void
}

export function TaskCard({ task, labels, assignees, commentCount, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const CategoryIcon = task.category === 'work' ? Briefcase : Home

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, background: 'var(--color-surface)', boxShadow: 'var(--shadow-sm)' }}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className="group flex cursor-grab flex-col gap-2 rounded-[var(--radius-md)] p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)] active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold leading-snug" style={{ color: 'var(--color-text)' }}>
          {task.title}
        </h4>
        <CategoryIcon size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--color-text-muted)' }} />
      </div>

      {task.description && (
        <p className="line-clamp-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {task.description}
        </p>
      )}

      {(task.start_time || task.end_time) && (
        <div className="text-[11px] font-medium" style={{ color: 'var(--color-accent)' }}>
          {task.start_time &&
            new Date(task.start_time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
          {task.end_time &&
            ` – ${new Date(task.end_time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`}
        </div>
      )}

      {labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {labels.map((l) => (
            <Badge key={l.id} bg={l.color}>
              {l.name}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PriorityBadge priority={task.priority} />
          <DueDateBadge dueDate={task.due_date} />
        </div>

        <div className="flex items-center gap-2">
          {!!commentCount && (
            <span
              className="flex items-center gap-0.5 text-[11px]"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <MessageSquare size={12} /> {commentCount}
            </span>
          )}
          {assignees.length > 0 && (
            <div className="flex -space-x-1.5">
              {assignees.slice(0, 3).map((m) => (
                <div
                  key={m.id}
                  title={m.name}
                  className="flex h-5 w-5 items-center justify-center rounded-full border-2 text-[9px] font-bold text-white"
                  style={{ background: m.avatar_color, borderColor: 'var(--color-surface)' }}
                >
                  {m.name.slice(0, 1).toUpperCase()}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
