import type { ReactNode } from 'react'

export function Badge({
  children,
  bg,
  fg = '#ffffff',
}: {
  children: ReactNode
  bg: string
  fg?: string
}) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none"
      style={{ background: bg, color: fg }}
    >
      {children}
    </span>
  )
}
