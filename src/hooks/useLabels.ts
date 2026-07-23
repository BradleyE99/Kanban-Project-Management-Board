import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import type { Label } from '../types'

export function useLabels() {
  const { userId } = useAuth()
  const { showToast } = useToast()
  const [labels, setLabels] = useState<Label[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load() {
      setLoading(true)
      const { data } = await supabase.from('labels').select('*').order('name', { ascending: true })
      if (!cancelled) {
        setLabels(data ?? [])
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [userId])

  const createLabel = useCallback(
    async (name: string, color: string) => {
      if (!userId) return
      const tempId = crypto.randomUUID()
      const optimistic: Label = { id: tempId, user_id: userId, name, color }
      setLabels((prev) => [...prev, optimistic])

      const { data, error } = await supabase.from('labels').insert({ user_id: userId, name, color }).select().single()

      if (error || !data) {
        setLabels((prev) => prev.filter((l) => l.id !== tempId))
        showToast('Could not create label.', 'error')
        return
      }
      setLabels((prev) => prev.map((l) => (l.id === tempId ? data : l)))
    },
    [userId, showToast],
  )

  const deleteLabel = useCallback(
    async (id: string) => {
      const previous = labels
      setLabels((prev) => prev.filter((l) => l.id !== id))
      const { error } = await supabase.from('labels').delete().eq('id', id)
      if (error) {
        setLabels(previous)
        showToast('Could not delete label.', 'error')
      }
    },
    [labels, showToast],
  )

  return { labels, loading, createLabel, deleteLabel }
}
