import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import type { Task, TaskStatus, Label, TeamMember } from '../../types'
import { TaskCard } from './TaskCard'
import { CardSkeleton } from '../ui/Skeleton'

export const COLUMN_DROPPABLE_PREFIX = 'column:'

interface ColumnProps {
  status: TaskStatus
  title: string
  tasks: Task[]
  loading: boolean
  labelsByTask: (taskId: string) => Label[]
  assigneesByTask: (taskId: string) => TeamMember[]
  commentCountByTask?: (taskId: string) => number
  onTaskClick: (task: Task) => void
  onAddTask: (status: TaskStatus) => void
}

export function Column({
  status,
  title,
  tasks,
  loading,
  labelsByTask,
  assigneesByTask,
  commentCountByTask,
  onTaskClick,
  onAddTask,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: `${COLUMN_DROPPABLE_PREFIX}${status}` })

  return (
    <div className="flex h-full w-72 shrink-0 flex-col gap-3 md:w-auto">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: `var(--color-${status})` }}
          />
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>
            {title}
          </h3>
          <span
            className="rounded-full px-1.5 py-0.5 text-[11px] font-semibold"
            style={{ background: 'var(--color-border)', color: 'var(--color-text-muted)' }}
          >
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(status)}
          className="rounded-full p-1 hover:brightness-95"
          style={{ background: 'var(--color-border)' }}
          aria-label={`Add task to ${title}`}
        >
          <Plus size={14} />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className="themed-scroll flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto rounded-[var(--radius-lg)] p-2 transition-colors"
        style={{
          background: isOver ? 'var(--color-bg)' : 'transparent',
          outline: isOver ? '2px dashed var(--color-primary)' : 'none',
          outlineOffset: '-2px',
        }}
      >
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                labels={labelsByTask(task.id)}
                assignees={assigneesByTask(task.id)}
                commentCount={commentCountByTask?.(task.id)}
                onClick={() => onTaskClick(task)}
              />
            ))}
          </SortableContext>
        )}

        {!loading && tasks.length === 0 && (
          <button
            onClick={() => onAddTask(status)}
            className="flex flex-1 items-center justify-center rounded-[var(--radius-md)] border border-dashed py-6 text-xs font-medium"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
          >
            Drop tasks here, or click to add one
          </button>
        )}
      </div>
    </div>
  )
}
