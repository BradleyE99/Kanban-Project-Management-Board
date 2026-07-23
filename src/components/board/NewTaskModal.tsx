import { useEffect, useState } from 'react'
import { Dumbbell, BookOpen, ChefHat, Briefcase, Users } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import type { TaskCategory, TaskPriority, TaskStatus } from '../../types'
import type { NewTaskInput } from '../../hooks/useTasks'
import { combineDateAndTime } from '../../lib/time'

const QUICK_ADD_PRESETS: { label: string; icon: typeof Dumbbell; title: string; category: TaskCategory }[] = [
  { label: 'Workout', icon: Dumbbell, title: 'Work out', category: 'personal' },
  { label: 'Read', icon: BookOpen, title: 'Read', category: 'personal' },
  { label: 'Cook', icon: ChefHat, title: 'Cook a meal', category: 'personal' },
  { label: 'Meeting', icon: Users, title: 'Meeting', category: 'work' },
  { label: 'Work session', icon: Briefcase, title: 'Focused work session', category: 'work' },
]

const inputClass =
  'w-full rounded-[var(--radius-sm)] border px-3 py-2 text-sm outline-none focus:ring-2'

export function NewTaskModal({
  open,
  defaultStatus,
  defaultCategory,
  onClose,
  onCreate,
}: {
  open: boolean
  defaultStatus: TaskStatus
  defaultCategory?: TaskCategory
  onClose: () => void
  onCreate: (input: NewTaskInput) => Promise<void>
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('normal')
  const [category, setCategory] = useState<TaskCategory>(defaultCategory ?? 'personal')
  const [dueDate, setDueDate] = useState('')
  const [time, setTime] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Each time the modal opens, reflect whatever category the board is
  // currently filtered to — e.g. opening "+ New Task" while viewing Work
  // should default to a Work task, not silently fall back to Personal.
  useEffect(() => {
    if (open) setCategory(defaultCategory ?? 'personal')
  }, [open, defaultCategory])

  function reset() {
    setTitle('')
    setDescription('')
    setPriority('normal')
    setCategory(defaultCategory ?? 'personal')
    setDueDate('')
    setTime('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setSubmitting(true)
    await onCreate({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      category,
      due_date: dueDate || null,
      start_time: combineDateAndTime(dueDate, time),
      status: defaultStatus,
    })
    setSubmitting(false)
    reset()
  }

  return (
    <Modal open={open} onClose={onClose} title="New task">
      <div className="mb-4 flex flex-wrap gap-1.5">
        {QUICK_ADD_PRESETS.map((preset) => {
          const Icon = preset.icon
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setTitle(preset.title)
                setCategory(preset.category)
              }}
              className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium hover:brightness-95"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
            >
              <Icon size={13} /> {preset.label}
            </button>
          )
        })}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Title *
          </label>
          <input
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs doing?"
            className={inputClass}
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
            rows={2}
            className={inputClass}
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className={inputClass}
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
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className={inputClass}
              style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
            >
              <option value="personal">Personal</option>
              <option value="work">Work</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Due date (optional)
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClass}
              style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Time of day (optional)
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={inputClass}
              style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
            />
          </div>
        </div>
        {time && (
          <p className="-mt-2 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
            Scheduled for {dueDate || 'today'} at {time} — it'll show up in order in the Day Planner widget.
          </p>
        )}

        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={!title.trim() || submitting}>
            {submitting ? 'Adding…' : 'Add task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
