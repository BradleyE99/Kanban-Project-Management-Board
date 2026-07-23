import { supabase } from './supabase'
import type { ActivityAction } from '../types'

export async function logActivity(
  userId: string,
  taskId: string,
  action: ActivityAction,
  detail?: Record<string, unknown>,
) {
  const { error } = await supabase.from('activity_log').insert({
    user_id: userId,
    task_id: taskId,
    action,
    detail: detail ?? null,
  })
  if (error) {
    // Activity logging is best-effort — never block the primary mutation on it.
    // eslint-disable-next-line no-console
    console.warn('Failed to log activity', error)
  }
}
