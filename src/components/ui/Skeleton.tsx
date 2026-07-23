import clsx from 'clsx'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx('animate-pulse rounded-[var(--radius-sm)]', className)}
      style={{ background: 'var(--color-border)' }}
    />
  )
}

export function CardSkeleton() {
  return (
    <div
      className="flex flex-col gap-2 rounded-[var(--radius-md)] p-3"
      style={{ background: 'var(--color-surface)', boxShadow: 'var(--shadow-sm)' }}
    >
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  )
}
