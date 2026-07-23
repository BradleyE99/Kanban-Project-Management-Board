import { useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { Search, Plus } from 'lucide-react'
import { COLUMNS } from '../../types'
import type { Task, TaskStatus, TaskCategory } from '../../types'
import { useBoardData } from '../../contexts/BoardDataContext'
import { Column, COLUMN_DROPPABLE_PREFIX } from './Column'
import { TaskCard } from './TaskCard'
import { NewTaskModal } from './NewTaskModal'
import { TaskDetailPanel } from './TaskDetailPanel'
import { EmptyState } from '../ui/EmptyState'
import { Button } from '../ui/Button'

function groupByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  const groups: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], in_review: [], done: [] }
  for (const t of tasks) groups[t.status].push(t)
  for (const status of Object.keys(groups) as TaskStatus[]) {
    groups[status].sort((a, b) => a.position - b.position)
  }
  return groups
}

function findColumnForTaskId(columns: Record<TaskStatus, Task[]>, id: string): TaskStatus | null {
  for (const status of Object.keys(columns) as TaskStatus[]) {
    if (columns[status].some((t) => t.id === id)) return status
  }
  return null
}

function resolveOverColumn(overId: string, columns: Record<TaskStatus, Task[]>): TaskStatus | null {
  if (overId.startsWith(COLUMN_DROPPABLE_PREFIX)) {
    return overId.slice(COLUMN_DROPPABLE_PREFIX.length) as TaskStatus
  }
  return findColumnForTaskId(columns, overId)
}

export function Board({ categoryFilter, search }: { categoryFilter: TaskCategory | 'all'; search: string }) {
  const { tasks, loading, createTask, moveTask, reorderWithinColumn, labels, members, labelIdsForTask, memberIdsForTask } =
    useBoardData()

  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [detailTask, setDetailTask] = useState<Task | null>(null)
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tasks.filter((t) => {
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false
      if (q && !t.title.toLowerCase().includes(q)) return false
      return true
    })
  }, [tasks, categoryFilter, search])

  const [columns, setColumns] = useState<Record<TaskStatus, Task[]>>(() => groupByStatus(filteredTasks))

  // Keep the drag-local column state in sync whenever the underlying task
  // list changes (initial load, realtime remote change, filter change) —
  // but not while a drag is actively in flight (activeTask set), so we
  // don't yank cards out from under the user's pointer mid-drag.
  useEffect(() => {
    if (!activeTask) setColumns(groupByStatus(filteredTasks))
  }, [filteredTasks, activeTask])

  const labelsByTask = (taskId: string) => {
    const ids = new Set(labelIdsForTask(taskId))
    return labels.filter((l) => ids.has(l.id))
  }
  const assigneesByTask = (taskId: string) => {
    const ids = new Set(memberIdsForTask(taskId))
    return members.filter((m) => ids.has(m.id))
  }

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id)
    setActiveTask(task ?? null)
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)
    const fromStatus = findColumnForTaskId(columns, activeId)
    const toStatus = resolveOverColumn(overId, columns)
    if (!fromStatus || !toStatus || fromStatus === toStatus) return

    setColumns((prev) => {
      const activeItems = prev[fromStatus]
      const activeIndex = activeItems.findIndex((t) => t.id === activeId)
      if (activeIndex === -1) return prev
      const [moved] = activeItems.slice(activeIndex, activeIndex + 1)

      const overItems = prev[toStatus]
      const overIndex = overItems.findIndex((t) => t.id === overId)
      const insertAt = overIndex === -1 ? overItems.length : overIndex

      return {
        ...prev,
        [fromStatus]: activeItems.filter((t) => t.id !== activeId),
        [toStatus]: [
          ...overItems.slice(0, insertAt),
          { ...moved, status: toStatus },
          ...overItems.slice(insertAt),
        ],
      }
    })
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveTask(null)
    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)
    const fromStatus = findColumnForTaskId(columns, activeId)
    let toStatus = resolveOverColumn(overId, columns)
    if (!fromStatus) return
    if (!toStatus) toStatus = fromStatus

    let finalColumns = columns
    if (fromStatus === toStatus) {
      const items = columns[toStatus]
      const oldIndex = items.findIndex((t) => t.id === activeId)
      const newIndex = items.findIndex((t) => t.id === overId)
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        finalColumns = { ...columns, [toStatus]: arrayMove(items, oldIndex, newIndex) }
        setColumns(finalColumns)
      }
    }

    const destIds = finalColumns[toStatus].map((t) => t.id)
    const destIndex = destIds.indexOf(activeId)

    if (fromStatus !== toStatus) {
      await moveTask(activeId, toStatus, destIndex === -1 ? destIds.length : destIndex)
      await reorderWithinColumn(toStatus, destIds)
      await reorderWithinColumn(fromStatus, finalColumns[fromStatus].map((t) => t.id))
    } else {
      await reorderWithinColumn(toStatus, destIds)
    }
  }

  const categoryLabel = categoryFilter === 'all' ? 'All tasks' : categoryFilter === 'work' ? 'Work tasks' : 'Personal tasks'
  const defaultCategory = categoryFilter === 'all' ? undefined : categoryFilter

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div
          className="flex flex-1 items-center gap-2 rounded-[var(--radius-sm)] border px-3 py-1.5"
          style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}
        >
          <Search size={15} style={{ color: 'var(--color-text-muted)' }} />
          <span className="text-xs font-medium" style={{ color: 'var(--color-text)' }}>
            {categoryLabel}
          </span>
          {search.trim() && (
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              matching "{search.trim()}"
            </span>
          )}
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            · {filteredTasks.length} shown
          </span>
        </div>
        <Button variant="primary" onClick={() => setNewTaskStatus('todo')}>
          <Plus size={16} /> New Task
        </Button>
      </div>

      {!loading && tasks.length === 0 ? (
        <EmptyState
          title="Your board is empty"
          description="Add your first task to get the game plan started."
          action={
            <Button variant="primary" onClick={() => setNewTaskStatus('todo')}>
              <Plus size={16} /> Add a task
            </Button>
          }
        />
      ) : !loading && filteredTasks.length === 0 ? (
        <EmptyState
          title={`No ${categoryLabel.toLowerCase()} yet`}
          description={
            search.trim()
              ? `Nothing matches "${search.trim()}" in this category. Try clearing the search or switching category.`
              : `Nothing here yet in ${categoryLabel.toLowerCase()} — your other tasks are still safe, just filtered out of view.`
          }
          action={
            !search.trim() && (
              <Button variant="primary" onClick={() => setNewTaskStatus('todo')}>
                <Plus size={16} /> Add a {categoryFilter === 'all' ? '' : `${categoryFilter} `}task
              </Button>
            )
          }
        />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="themed-scroll flex flex-1 gap-4 overflow-x-auto pb-2">
            {COLUMNS.map((col) => (
              <Column
                key={col.id}
                status={col.id}
                title={col.title}
                tasks={columns[col.id]}
                loading={loading}
                labelsByTask={labelsByTask}
                assigneesByTask={assigneesByTask}
                onTaskClick={setDetailTask}
                onAddTask={setNewTaskStatus}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <TaskCard
                task={activeTask}
                labels={labelsByTask(activeTask.id)}
                assignees={assigneesByTask(activeTask.id)}
                onClick={() => {}}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <NewTaskModal
        open={newTaskStatus !== null}
        defaultStatus={newTaskStatus ?? 'todo'}
        defaultCategory={defaultCategory}
        onClose={() => setNewTaskStatus(null)}
        onCreate={async (input) => {
          await createTask(input)
          setNewTaskStatus(null)
        }}
      />

      <TaskDetailPanel task={detailTask} onClose={() => setDetailTask(null)} />
    </div>
  )
}
