import { useState } from 'react'
import { Users, Plus, X } from 'lucide-react'
import { useBoardData } from '../../contexts/BoardDataContext'
import { WidgetCard } from './WidgetCard'

const AVATAR_COLORS = ['#ff6b35', '#1d9bf0', '#2ecc71', '#f5a623', '#8b5cf6', '#e5484d']

export function TeamWidget() {
  const { members, addMember, removeMember } = useBoardData()
  const [name, setName] = useState('')

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const color = AVATAR_COLORS[members.length % AVATAR_COLORS.length]
    await addMember(name.trim(), color)
    setName('')
  }

  return (
    <WidgetCard title="Team" icon={<Users size={13} style={{ color: 'var(--color-primary)' }} />}>
      <div className="flex flex-col gap-2">
        {members.map((m) => (
          <div key={m.id} className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 py-1.5" style={{ background: 'var(--color-bg)' }}>
            <div className="flex items-center gap-2">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ background: m.avatar_color }}
              >
                {m.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-sm" style={{ color: 'var(--color-text)' }}>
                {m.name}
              </span>
            </div>
            <button onClick={() => removeMember(m.id)} aria-label={`Remove ${m.name}`} className="opacity-40 hover:opacity-100">
              <X size={13} />
            </button>
          </div>
        ))}

        {members.length === 0 && (
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            No teammates yet — these are local labels, not real accounts.
          </p>
        )}

        <form onSubmit={handleAdd} className="mt-1 flex gap-1.5">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Add teammate…"
            className="w-full rounded-[var(--radius-sm)] border px-2 py-1.5 text-xs outline-none"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
          />
          <button
            type="submit"
            className="flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] px-2"
            style={{ background: 'var(--color-primary)', color: 'var(--color-primary-contrast)' }}
            aria-label="Add teammate"
          >
            <Plus size={14} />
          </button>
        </form>
      </div>
    </WidgetCard>
  )
}
