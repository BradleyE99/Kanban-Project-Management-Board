import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { logActivity } from '../lib/activity'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import type { Task, TaskCategory, TaskPriority, TaskStatus } from '../types'

export interface NewTaskInput {
  title: string
  description?: string
  priority?: TaskPriority
  category?: TaskCategory
  due_date?: string | null
  start_time?: string | null
  end_time?: string | null
  status?: TaskStatus
}

export function useTasks() {
  const { userId } = useAuth()
  const { showToast } = useToast()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load() {
      setLoading(true)
      const { data, error: loadError } = await supabase
        .from('tasks')
        .select('*')
        .order('status', { ascending: true })
        .order('position', { ascending: true })

      if (cancelled) return
      if (loadError) {
        setError(loadError.message)
      } else {
        setTasks(data ?? [])
        setError(null)
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [userId])

  const createTask = useCallback(
    async (input: NewTaskInput) => {
      if (!userId) return
      const status = input.status ?? 'todo'
      const siblingCount = tasks.filter((t) => t.status === status).length
      const tempId = crypto.randomUUID()
      const optimistic: Task = {
        id: tempId,
        title: input.title,
        description: input.description ?? null,
        status,
        priority: input.priority ?? 'normal',
        category: input.category ?? 'personal',
        due_date: input.due_date ?? null,
        start_time: input.start_time ?? null,
        end_time: input.end_time ?? null,
        position: siblingCount,
        user_id: userId,
        created_at: new Date(0).toISOString(),
        updated_at: new Date(0).toISOString(),
      }

      setTasks((prev) => [...prev, optimistic])

      const { data, error: insertError } = await supabase
        .from('tasks')
        .insert({ ...optimistic, id: undefined, created_at: undefined, updated_at: undefined })
        .select()
        .single()

      if (insertError || !data) {
        setTasks((prev) => prev.filter((t) => t.id !== tempId))
        showToast('Could not create task. Please try again.', 'error')
        return
      }

      setTasks((prev) => prev.map((t) => (t.id === tempId ? data : t)))
      await logActivity(userId, data.id, 'created', { title: data.title })
    },
    [tasks, userId, showToast],
  )

  const updateTask = useCallback(
    async (id: string, patch: Partial<Task>, activity?: { action: Parameters<typeof logActivity>[2]; detail?: Record<string, unknown> }) => {
      const previous = tasks
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))

      const { error: updateError } = await supabase.from('tasks').update(patch).eq('id', id)

      if (updateError) {
        setTasks(previous)
        showToast('Update failed — change was rolled back.', 'error')
        return
      }

      if (userId && activity) {
        await logActivity(userId, id, activity.action, activity.detail)
      }
    },
    [tasks, userId, showToast],
  )

  /** Move a task to a new column/position — used by the drag-and-drop board. */
  const moveTask = useCallback(
    async (id: string, newStatus: TaskStatus, newPosition: number) => {
      const task = tasks.find((t) => t.id === id)
      if (!task) return
      const fromStatus = task.status
      await updateTask(
        id,
        { status: newStatus, position: newPosition },
        fromStatus !== newStatus ? { action: 'status_changed', detail: { from: fromStatus, to: newStatus } } : undefined,
      )
    },
    [tasks, updateTask],
  )

  const deleteTask = useCallback(
    async (id: string) => {
      const previous = tasks
      setTasks((prev) => prev.filter((t) => t.id !== id))

      const { error: deleteError } = await supabase.from('tasks').delete().eq('id', id)
      if (deleteError) {
        setTasks(previous)
        showToast('Could not delete task.', 'error')
      }
    },
    [tasks, showToast],
  )

  /** Persist a full reordering of positions within one column (post drag-end). */
  const reorderWithinColumn = useCallback(
    async (status: TaskStatus, orderedIds: string[]) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.status !== status) return t
          const idx = orderedIds.indexOf(t.id)
          return idx === -1 ? t : { ...t, position: idx }
        }),
      )

      await Promise.all(
        orderedIds.map((id, idx) => supabase.from('tasks').update({ position: idx }).eq('id', id)),
      )
    },
    [],
  )

  return { tasks, loading, error, createTask, updateTask, moveTask, deleteTask, reorderWithinColumn }
}
