import type { ButtonHTMLAttributes } from 'react'
import clsx from 'clsx'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: 'text-white',
  secondary: 'border',
  ghost: '',
  danger: 'text-white',
}

export function Button({ variant = 'secondary', size = 'md', className, style, children, ...rest }: ButtonProps) {
  const baseStyle: React.CSSProperties = { ...style }
  if (variant === 'primary') {
    baseStyle.background = 'var(--color-primary)'
    baseStyle.color = 'var(--color-primary-contrast)'
  } else if (variant === 'danger') {
    baseStyle.background = 'var(--color-danger)'
  } else if (variant === 'secondary') {
    baseStyle.background = 'var(--color-surface)'
    baseStyle.borderColor = 'var(--color-border)'
    baseStyle.color = 'var(--color-text)'
  } else {
    baseStyle.color = 'var(--color-text)'
  }

  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] font-medium transition-transform active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100',
        size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-sm',
        VARIANT_CLASSES[variant],
        variant === 'primary' && 'hover:brightness-105',
        className,
      )}
      style={baseStyle}
      {...rest}
    >
      {children}
    </button>
  )
}
