import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { ActivityLogEntry } from '../types'

/** Loaded lazily alongside comments when a task's detail panel is opened. */
export function useActivityLog(taskId: string | null) {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!taskId) {
      setEntries([])
      return
    }
    const currentTaskId = taskId
    let cancelled = false

    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('activity_log')
        .select('*')
        .eq('task_id', currentTaskId)
        .order('created_at', { ascending: false })
      if (!cancelled) {
        setEntries(data ?? [])
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [taskId])

  return { entries, loading }
}
