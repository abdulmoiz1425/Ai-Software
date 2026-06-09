import { cn } from '@/lib/utils'
import { ReactNode, ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline' | 'success'
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
  loading?: boolean
  icon?: ReactNode
}

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm:   'text-xs px-3.5 py-1.5 gap-1.5 rounded-lg h-8',
  md:   'text-sm px-4.5 px-4 py-2.5 gap-2 rounded-xl h-10',
  lg:   'text-sm px-6 py-3 gap-2.5 rounded-xl h-12',
  icon: 'p-2 rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  loading = false,
  icon,
  className,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading

  let inlineStyle: React.CSSProperties = { ...style }
  let baseClass = 'inline-flex items-center justify-center font-semibold border transition-all duration-150 select-none active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none'

  if (variant === 'primary') {
    inlineStyle = { ...inlineStyle, background: 'var(--grad-accent)', borderColor: 'transparent', color: 'white', boxShadow: '0 4px 14px var(--accent-glow)' }
    baseClass += ' hover:opacity-90 hover:shadow-lg'
  }
  if (variant === 'secondary') {
    inlineStyle = { ...inlineStyle, background: 'var(--muted-bg)', borderColor: 'var(--card-border)', color: 'var(--foreground)' }
    baseClass += ' hover:opacity-80'
  }
  if (variant === 'ghost') {
    inlineStyle = { ...inlineStyle, background: 'transparent', borderColor: 'transparent', color: 'var(--muted)' }
    baseClass += ' hover:opacity-70'
  }
  if (variant === 'danger') {
    inlineStyle = { ...inlineStyle, background: 'var(--danger)', borderColor: 'transparent', color: 'white', boxShadow: '0 4px 12px rgba(239,68,68,0.3)' }
    baseClass += ' hover:opacity-90'
  }
  if (variant === 'outline') {
    inlineStyle = { ...inlineStyle, background: 'transparent', borderColor: 'var(--accent)', color: 'var(--accent)' }
    baseClass += ' hover:opacity-80'
  }
  if (variant === 'success') {
    inlineStyle = { ...inlineStyle, background: 'var(--grad-green)', borderColor: 'transparent', color: 'white', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }
    baseClass += ' hover:opacity-90'
  }

  return (
    <button
      disabled={isDisabled}
      style={inlineStyle}
      className={cn(baseClass, SIZE_STYLES[size], className)}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
      ) : icon}
      {size !== 'icon' && children}
    </button>
  )
}
