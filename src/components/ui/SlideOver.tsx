import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export function SlideOver({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="absolute inset-0 bg-black/30"
        style={{ animation: 'toast-in 150ms ease-out' }}
        onClick={onClose}
      />
      <div
        className="themed-scroll relative flex h-full w-full max-w-md flex-col overflow-y-auto"
        style={{ background: 'var(--color-surface)', boxShadow: 'var(--shadow-lift)' }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <h2 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 hover:brightness-95"
            style={{ background: 'var(--color-bg)' }}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 px-5 py-4">{children}</div>
      </div>
    </div>
  )
}
