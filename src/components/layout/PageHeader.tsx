import { ReactNode } from 'react'

interface Stat { label: string; value: string | number }

interface Props {
  title: string
  subtitle: string
  icon: ReactNode
  accent: string
  gradient?: string   // kept for call-site compat, no longer rendered
  stats?: Stat[]
  action?: ReactNode
}

export function PageHeader({ title, subtitle, icon, accent, stats, action }: Props) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-2">

      {/* Left: icon + title + subtitle */}
      <div className="flex items-center gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: `${accent}18`,
            color: accent,
            border: `1px solid ${accent}32`,
            boxShadow: `0 0 20px ${accent}18`,
          }}>
          {icon}
        </div>
        <div>
          <h2
            className="text-[21px] font-black tracking-tight leading-none"
            style={{ color: 'var(--foreground)' }}>
            {title}
          </h2>
          <p className="text-[13px] mt-1.5 font-medium" style={{ color: 'var(--muted)' }}>
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right: stat chips + optional action */}
      <div className="flex items-center gap-3 flex-wrap shrink-0">
        {stats?.map(s => (
          <div
            key={s.label}
            className="text-center px-5 py-3 rounded-xl glass-sm"
            style={{
              border: `1px solid ${accent}28`,
              boxShadow: `0 0 14px ${accent}10`,
            }}>
            <p
              className="text-[20px] font-black leading-none tabular-nums"
              style={{ color: accent }}>
              {s.value}
            </p>
            <p
              className="text-[10px] mt-1.5 font-bold uppercase tracking-wider"
              style={{ color: 'var(--muted)' }}>
              {s.label}
            </p>
          </div>
        ))}
        {action && <div>{action}</div>}
      </div>
    </div>
  )
}
