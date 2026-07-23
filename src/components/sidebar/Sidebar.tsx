import { useState } from 'react'
import { ChevronLeft, ChevronRight, Search, Plus, X, Info } from 'lucide-react'
import { usePreferences } from '../../contexts/PreferencesContext'
import { useBoardData } from '../../contexts/BoardDataContext'
import { THEMES, WIDGET_LABELS } from '../../types'
import type { WidgetKey, TaskCategory } from '../../types'
import { Badge } from '../ui/Badge'

const LABEL_COLORS = ['#8b5cf6', '#ff6b35', '#1d9bf0', '#2ecc71', '#f5a623', '#e5484d']

interface SidebarProps {
  collapsed: boolean
  onToggleCollapsed: () => void
  categoryFilter: TaskCategory | 'all'
  onCategoryFilterChange: (value: TaskCategory | 'all') => void
  search: string
  onSearchChange: (value: string) => void
}

export function Sidebar({
  collapsed,
  onToggleCollapsed,
  categoryFilter,
  onCategoryFilterChange,
  search,
  onSearchChange,
}: SidebarProps) {
  const { theme, setTheme, widgetVisibility, toggleWidget } = usePreferences()
  const { labels, createLabel, deleteLabel } = useBoardData()
  const [newLabel, setNewLabel] = useState('')

  if (collapsed) {
    return (
      <div
        className="flex h-full w-12 flex-col items-center gap-3 border-r py-3"
        style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}
      >
        <button
          onClick={onToggleCollapsed}
          className="rounded-full p-1.5 hover:brightness-95"
          style={{ background: 'var(--color-bg)' }}
          aria-label="Expand sidebar"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    )
  }

  return (
    <div
      className="themed-scroll flex h-full w-72 shrink-0 flex-col gap-5 overflow-y-auto border-r p-4"
      style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)' }}>
          PlayBoard
        </h2>
        <button
          onClick={onToggleCollapsed}
          className="rounded-full p-1.5 hover:brightness-95"
          style={{ background: 'var(--color-bg)' }}
          aria-label="Collapse sidebar"
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {/* Search */}
      <div>
        <div
          className="flex items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 py-1.5"
          style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)' }}
        >
          <Search size={14} style={{ color: 'var(--color-text-muted)' }} />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks…"
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: 'var(--color-text)' }}
          />
          {search && (
            <button onClick={() => onSearchChange('')} aria-label="Clear search">
              <X size={13} style={{ color: 'var(--color-text-muted)' }} />
            </button>
          )}
        </div>
      </div>

      {/* Category filter */}
      <div>
        <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
          Category
        </h3>
        <div className="flex gap-1.5">
          {(['all', 'personal', 'work'] as const).map((c) => (
            <button
              key={c}
              onClick={() => onCategoryFilterChange(c)}
              className="flex-1 rounded-[var(--radius-sm)] border px-2 py-1.5 text-xs font-semibold capitalize"
              style={{
                borderColor: categoryFilter === c ? 'var(--color-primary)' : 'var(--color-border)',
                background: categoryFilter === c ? 'var(--color-primary)' : 'var(--color-bg)',
                color: categoryFilter === c ? 'var(--color-primary-contrast)' : 'var(--color-text)',
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Theme picker */}
      <div>
        <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
          Theme
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className="flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2 py-1.5 text-xs font-medium"
              style={{
                borderColor: theme === t.id ? 'var(--color-primary)' : 'var(--color-border)',
                background: theme === t.id ? 'var(--color-bg)' : 'transparent',
                color: 'var(--color-text)',
              }}
            >
              <span>{t.emoji}</span> {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Widget visibility */}
      <div>
        <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
          Widgets
        </h3>
        <div className="flex flex-col gap-1">
          {(Object.keys(WIDGET_LABELS) as WidgetKey[]).map((key) => {
            const isBoard = key === 'board'
            return (
              <label
                key={key}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-sm"
                title={isBoard ? 'The board is the app — it always stays visible.' : undefined}
              >
                <span style={{ color: isBoard ? 'var(--color-text-muted)' : 'var(--color-text)' }}>
                  {WIDGET_LABELS[key]}
                </span>
                <span className="flex items-center gap-1">
                  {isBoard && <Info size={12} style={{ color: 'var(--color-text-muted)' }} />}
                  <input
                    type="checkbox"
                    checked={isBoard ? true : widgetVisibility[key]}
                    disabled={isBoard}
                    onChange={() => toggleWidget(key)}
                    className="h-4 w-4 accent-[var(--color-primary)] disabled:opacity-50"
                  />
                </span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Labels management */}
      <div>
        <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
          Labels
        </h3>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {labels.map((l) => (
            <button key={l.id} onClick={() => deleteLabel(l.id)} title="Click to delete" className="group">
              <Badge bg={l.color}>
                {l.name}
                <X size={10} className="opacity-0 group-hover:opacity-100" />
              </Badge>
            </button>
          ))}
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (!newLabel.trim()) return
            await createLabel(newLabel.trim(), LABEL_COLORS[labels.length % LABEL_COLORS.length])
            setNewLabel('')
          }}
          className="flex gap-1.5"
        >
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="New label…"
            className="w-full rounded-[var(--radius-sm)] border px-2 py-1.5 text-xs outline-none"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
          />
          <button
            type="submit"
            className="flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] px-2"
            style={{ background: 'var(--color-primary)', color: 'var(--color-primary-contrast)' }}
            aria-label="Add label"
          >
            <Plus size={14} />
          </button>
        </form>
      </div>
    </div>
  )
}
