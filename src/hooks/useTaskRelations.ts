import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { logActivity } from '../lib/activity'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import type { TaskAssigneeRow, TaskLabelRow } from '../types/database'

/**
 * Manages the two many-to-many join tables (task_labels, task_assignees)
 * for the whole board at once, so task cards don't each fire their own
 * query. Exposes lookup-by-task-id plus toggle mutations.
 */
export function useTaskRelations() {
  const { userId } = useAuth()
  const { showToast } = useToast()
  const [taskLabels, setTaskLabels] = useState<TaskLabelRow[]>([])
  const [taskAssignees, setTaskAssignees] = useState<TaskAssigneeRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load() {
      setLoading(true)
      const [labelsRes, assigneesRes] = await Promise.all([
        supabase.from('task_labels').select('*'),
        supabase.from('task_assignees').select('*'),
      ])
      if (!cancelled) {
        setTaskLabels(labelsRes.data ?? [])
        setTaskAssignees(assigneesRes.data ?? [])
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [userId])

  const labelIdsForTask = useCallback(
    (taskId: string) => taskLabels.filter((tl) => tl.task_id === taskId).map((tl) => tl.label_id),
    [taskLabels],
  )

  const memberIdsForTask = useCallback(
    (taskId: string) => taskAssignees.filter((ta) => ta.task_id === taskId).map((ta) => ta.member_id),
    [taskAssignees],
  )

  const toggleLabel = useCallback(
    async (taskId: string, labelId: string) => {
      if (!userId) return
      const exists = taskLabels.some((tl) => tl.task_id === taskId && tl.label_id === labelId)
      const previous = taskLabels

      if (exists) {
        setTaskLabels((prev) => prev.filter((tl) => !(tl.task_id === taskId && tl.label_id === labelId)))
        const { error } = await supabase.from('task_labels').delete().eq('task_id', taskId).eq('label_id', labelId)
        if (error) {
          setTaskLabels(previous)
          showToast('Could not remove label.', 'error')
        }
      } else {
        setTaskLabels((prev) => [...prev, { task_id: taskId, label_id: labelId, user_id: userId }])
        const { error } = await supabase.from('task_labels').insert({ task_id: taskId, label_id: labelId, user_id: userId })
        if (error) {
          setTaskLabels(previous)
          showToast('Could not add label.', 'error')
        }
      }
    },
    [taskLabels, userId, showToast],
  )

  const toggleAssignee = useCallback(
    async (taskId: string, memberId: string) => {
      if (!userId) return
      const exists = taskAssignees.some((ta) => ta.task_id === taskId && ta.member_id === memberId)
      const previous = taskAssignees

      if (exists) {
        setTaskAssignees((prev) => prev.filter((ta) => !(ta.task_id === taskId && ta.member_id === memberId)))
        const { error } = await supabase.from('task_assignees').delete().eq('task_id', taskId).eq('member_id', memberId)
        if (error) {
          setTaskAssignees(previous)
          showToast('Could not unassign member.', 'error')
        } else {
          await logActivity(userId, taskId, 'unassigned', { member_id: memberId })
        }
      } else {
        setTaskAssignees((prev) => [...prev, { task_id: taskId, member_id: memberId, user_id: userId }])
        const { error } = await supabase.from('task_assignees').insert({ task_id: taskId, member_id: memberId, user_id: userId })
        if (error) {
          setTaskAssignees(previous)
          showToast('Could not assign member.', 'error')
        } else {
          await logActivity(userId, taskId, 'assigned', { member_id: memberId })
        }
      }
    },
    [taskAssignees, userId, showToast],
  )

  return { loading, labelIdsForTask, memberIdsForTask, toggleLabel, toggleAssignee }
}
