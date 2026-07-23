import type { ReactNode } from 'react'

/** Friendly mascot: a bouncing ball with a face — cheap to draw, on-theme, never childish thanks to restrained line-art. */
function MascotIllustration() {
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <circle cx="44" cy="44" r="36" fill="var(--color-primary)" opacity="0.12" />
      <circle cx="44" cy="44" r="26" fill="var(--color-primary)" />
      <path
        d="M44 18a26 26 0 0 1 22.5 13M44 70a26 26 0 0 1-22.5-13"
        stroke="var(--color-surface)"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.5"
      />
      <circle cx="36" cy="40" r="3" fill="var(--color-surface)" />
      <circle cx="52" cy="40" r="3" fill="var(--color-surface)" />
      <path
        d="M35 51c3 3 6 4.5 9 4.5s6-1.5 9-4.5"
        stroke="var(--color-surface)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <MascotIllustration />
      <h3 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>
        {title}
      </h3>
      {description && (
        <p className="max-w-xs text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  )
}
