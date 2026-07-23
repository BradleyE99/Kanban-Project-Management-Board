import type { ReactNode } from 'react'
import { GripVertical } from 'lucide-react'

export function WidgetCard({
  title,
  icon,
  children,
}: {
  title: string
  icon?: ReactNode
  children: ReactNode
}) {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)]"
      style={{ background: 'var(--color-surface)', boxShadow: 'var(--shadow-sm)' }}
    >
      <div
        className="widget-drag-handle flex cursor-move items-center gap-1.5 border-b px-3 py-2"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <GripVertical size={13} style={{ color: 'var(--color-text-muted)' }} className="shrink-0" />
        {icon}
        <h3 className="truncate text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
          {title}
        </h3>
      </div>
      <div className="themed-scroll flex-1 overflow-y-auto p-3">{children}</div>
    </div>
  )
}
