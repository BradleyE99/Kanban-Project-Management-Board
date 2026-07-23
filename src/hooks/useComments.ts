import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { logActivity } from '../lib/activity'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import type { Comment } from '../types'

/** Loaded lazily — only fetched once a task's detail panel is opened. */
export function useComments(taskId: string | null) {
  const { userId } = useAuth()
  const { showToast } = useToast()
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!taskId) {
      setComments([])
      return
    }
    const currentTaskId = taskId
    let cancelled = false

    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('comments')
        .select('*')
        .eq('task_id', currentTaskId)
        .order('created_at', { ascending: true })
      if (!cancelled) {
        setComments(data ?? [])
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [taskId])

  const addComment = useCallback(
    async (body: string) => {
      if (!userId || !taskId || !body.trim()) return
      const tempId = crypto.randomUUID()
      const optimistic: Comment = {
        id: tempId,
        task_id: taskId,
        user_id: userId,
        body,
        created_at: new Date().toISOString(),
      }
      setComments((prev) => [...prev, optimistic])

      const { data, error } = await supabase
        .from('comments')
        .insert({ task_id: taskId, user_id: userId, body })
        .select()
        .single()

      if (error || !data) {
        setComments((prev) => prev.filter((c) => c.id !== tempId))
        showToast('Could not post comment.', 'error')
        return
      }
      setComments((prev) => prev.map((c) => (c.id === tempId ? data : c)))
      await logActivity(userId, taskId, 'commented')
    },
    [taskId, userId, showToast],
  )

  return { comments, loading, addComment }
}
