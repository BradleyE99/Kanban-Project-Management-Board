import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import type { TeamMember } from '../types'

export function useTeamMembers() {
  const { userId } = useAuth()
  const { showToast } = useToast()
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load() {
      setLoading(true)
      const { data } = await supabase.from('team_members').select('*').order('created_at', { ascending: true })
      if (!cancelled) {
        setMembers(data ?? [])
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [userId])

  const addMember = useCallback(
    async (name: string, avatarColor: string) => {
      if (!userId) return
      const tempId = crypto.randomUUID()
      const optimistic: TeamMember = {
        id: tempId,
        user_id: userId,
        name,
        avatar_color: avatarColor,
        created_at: new Date().toISOString(),
      }
      setMembers((prev) => [...prev, optimistic])

      const { data, error } = await supabase
        .from('team_members')
        .insert({ user_id: userId, name, avatar_color: avatarColor })
        .select()
        .single()

      if (error || !data) {
        setMembers((prev) => prev.filter((m) => m.id !== tempId))
        showToast('Could not add team member.', 'error')
        return
      }
      setMembers((prev) => prev.map((m) => (m.id === tempId ? data : m)))
    },
    [userId, showToast],
  )

  const removeMember = useCallback(
    async (id: string) => {
      const previous = members
      setMembers((prev) => prev.filter((m) => m.id !== id))
      const { error } = await supabase.from('team_members').delete().eq('id', id)
      if (error) {
        setMembers(previous)
        showToast('Could not remove team member.', 'error')
      }
    },
    [members, showToast],
  )

  return { members, loading, addMember, removeMember }
}
