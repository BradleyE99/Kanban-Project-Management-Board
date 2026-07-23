import { useEffect, useState } from 'react'
import { Trash2, Send, Check } from 'lucide-react'
import { SlideOver } from '../ui/SlideOver'
import { Button } from '../ui/Button'
import { useBoardData } from '../../contexts/BoardDataContext'
import { useComments } from '../../hooks/useComments'
import { useActivityLog } from '../../hooks/useActivityLog'
import type { Task, TaskCategory, TaskPriority, TaskStatus } from '../../types'
import { COLUMNS } from '../../types'
import { combineDateAndTime, timeInputFromTimestamp } from '../../lib/time'

const fieldClass = 'w-full rounded-[var(--radius-sm)] border px-3 py-2 text-sm outline-none'

const ACTIVITY_LABELS: Record<string, (detail: Record<string, unknown> | null) => string> = {
  created: () => 'Created this task',
  status_changed: (d) => `Moved ${String(d?.from ?? '?')} → ${String(d?.to ?? '?')}`,
  edited: () => 'Edited task details',
  assigned: () => 'Assigned a team member',
  unassigned: () => 'Unassigned a team member',
  commented: () => 'Left a comment',
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.round(hours / 24)}d ago`
}

export function TaskDetailPanel({ task, onClose }: { task: Task | null; onClose: () => void }) {
  const { updateTask, deleteTask, labels, members, labelIdsForTask, memberIdsForTask, toggleLabel, toggleAssignee } =
    useBoardData()
  const { comments, addComment } = useComments(task?.id ?? null)
  const { entries } = useActivityLog(task?.id ?? null)
  const [commentDraft, setCommentDraft] = useState('')
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [time, setTime] = useState(timeInputFromTimestamp(task?.start_time ?? null))

  useEffect(() => {
    setTitle(task?.title ?? '')
    setDescription(task?.description ?? '')
    setTime(timeInputFromTimestamp(task?.start_time ?? null))
  }, [task?.id, task?.title, task?.description, task?.start_time])

  if (!task) return null

  const activeLabelIds = new Set(labelIdsForTask(task.id))
  const activeMemberIds = new Set(memberIdsForTask(task.id))

  async function commitField<K extends keyof Task>(key: K, value: Task[K]) {
    if (!task || task[key] === value) return
    await updateTask(task.id, { [key]: value } as Partial<Task>, { action: 'edited', detail: { field: key } })
  }

  return (
    <SlideOver open={!!task} onClose={onClose} title="Task details">
      <div className="flex flex-col gap-5">
        <div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => commitField('title', title)}
            className={`${fieldClass} text-base font-semibold`}
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => commitField('description', description || null)}
            rows={3}
            className={fieldClass}
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Status
            </label>
            <select
              value={task.status}
              onChange={(e) =>
                updateTask(
                  task.id,
                  { status: e.target.value as TaskStatus },
                  { action: 'status_changed', detail: { from: task.status, to: e.target.value } },
                )
              }
              className={fieldClass}
              style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
            >
              {COLUMNS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Priority
            </label>
            <select
              value={task.priority}
              onChange={(e) => commitField('priority', e.target.value as TaskPriority)}
              className={fieldClass}
              style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Category
            </label>
            <select
              value={task.category}
              onChange={(e) => commitField('category', e.target.value as TaskCategory)}
              className={fieldClass}
              style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
            >
              <option value="personal">Personal</option>
              <option value="work">Work</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Due date
            </label>
            <input
              type="date"
              value={task.due_date ?? ''}
              onChange={(e) => {
                const nextDueDate = e.target.value || null
                commitField('due_date', nextDueDate)
                if (time) commitField('start_time', combineDateAndTime(nextDueDate ?? '', time))
              }}
              className={fieldClass}
              style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Time of day
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => {
                const nextTime = e.target.value
                setTime(nextTime)
                commitField('start_time', combineDateAndTime(task.due_date ?? '', nextTime))
              }}
              className={fieldClass}
              style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
            />
          </div>
        </div>
        {time && (
          <p className="-mt-3 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
            Scheduled at {time} on {task.due_date || 'today'} — orders it in the Day Planner widget.
          </p>
        )}

        {/* Labels */}
        <div>
          <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Labels
          </label>
          <div className="flex flex-wrap gap-1.5">
            {labels.length === 0 && (
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                No labels yet — create some from the sidebar.
              </span>
            )}
            {labels.map((label) => {
              const active = activeLabelIds.has(label.id)
              return (
                <button
                  key={label.id}
                  onClick={() => toggleLabel(task.id, label.id)}
                  title={active ? `Remove ${label.name}` : `Attach ${label.name}`}
                  className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors hover:brightness-95"
                  style={
                    active
                      ? { background: label.color, borderColor: label.color, color: '#ffffff' }
                      : { background: 'var(--color-bg)', borderColor: label.color, color: label.color }
                  }
                >
                  {active && <Check size={12} />}
                  {label.name}
                </button>
              )
            })}
          </div>
        </div>

        {/* Assignees */}
        <div>
          <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Assignees
          </label>
          <div className="flex flex-wrap gap-1.5">
            {members.length === 0 && (
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                No team members yet — add some from the sidebar.
              </span>
            )}
            {members.map((member) => {
              const active = activeMemberIds.has(member.id)
              return (
                <button
                  key={member.id}
                  onClick={() => toggleAssignee(task.id, member.id)}
                  title={active ? `Unassign ${member.name}` : `Assign ${member.name}`}
                  className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors hover:brightness-95"
                  style={
                    active
                      ? { background: member.avatar_color, borderColor: member.avatar_color, color: '#ffffff' }
                      : { background: 'var(--color-bg)', borderColor: member.avatar_color, color: 'var(--color-text)' }
                  }
                >
                  {active ? (
                    <Check size={12} />
                  ) : (
                    <span className="h-3.5 w-3.5 rounded-full" style={{ background: member.avatar_color }} />
                  )}
                  {member.name}
                </button>
              )
            })}
          </div>
        </div>

        {/* Comments */}
        <div>
          <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Comments
          </label>
          <div className="flex flex-col gap-2">
            {comments.map((c) => (
              <div
                key={c.id}
                className="rounded-[var(--radius-sm)] p-2 text-sm"
                style={{ background: 'var(--color-bg)' }}
              >
                <p style={{ color: 'var(--color-text)' }}>{c.body}</p>
                <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                  {timeAgo(c.created_at)}
                </span>
              </div>
            ))}
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                if (!commentDraft.trim()) return
                await addComment(commentDraft)
                setCommentDraft('')
              }}
              className="flex gap-2"
            >
              <input
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                placeholder="Add a comment…"
                className={fieldClass}
                style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
              />
              <Button type="submit" variant="secondary" aria-label="Post comment">
                <Send size={14} />
              </Button>
            </form>
          </div>
        </div>

        {/* Activity log */}
        <div>
          <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Activity
          </label>
          <ol className="flex flex-col gap-2 border-l-2 pl-3" style={{ borderColor: 'var(--color-border)' }}>
            {entries.map((entry) => (
              <li key={entry.id} className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                <span style={{ color: 'var(--color-text)' }}>
                  {(ACTIVITY_LABELS[entry.action] ?? (() => entry.action))(entry.detail)}
                </span>{' '}
                · {timeAgo(entry.created_at)}
              </li>
            ))}
            {entries.length === 0 && <li className="text-xs">No activity yet.</li>}
          </ol>
        </div>

        <Button
          variant="danger"
          onClick={async () => {
            await deleteTask(task.id)
            onClose()
          }}
        >
          <Trash2 size={14} /> Delete task
        </Button>
      </div>
    </SlideOver>
  )
}
