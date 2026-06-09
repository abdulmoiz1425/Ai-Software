'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useTheme } from 'next-themes'
import { FOLLOW_UP_RATES } from '@/lib/mock-data'

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-sm px-3 py-2.5 text-xs">
      <p className="font-semibold mb-1.5" style={{ color: 'var(--foreground)' }}>{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.fill }} />
          <span style={{ color: 'var(--muted)' }}>{p.name}:</span>
          <span className="font-bold" style={{ color: 'var(--foreground)' }}>{p.value}</span>
        </div>
      ))}
      {payload.length >= 2 && (
        <p className="mt-1.5 pt-1.5 border-t font-medium" style={{ borderColor: 'var(--card-border)', color: 'var(--success)' }}>
          Open rate: {Math.round((payload[1]?.value / payload[0]?.value) * 100)}%
        </p>
      )}
    </div>
  )
}

export function ResponseRateChart() {
  const { theme } = useTheme()
  const isDark     = theme === 'dark'
  const gridColor  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
  const labelColor = isDark ? '#94a3b8' : '#64748b'

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={FOLLOW_UP_RATES} barCategoryGap="30%" barGap={3}>
        <defs>
          <linearGradient id="gradSent"    x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#6366f1" stopOpacity={0.35} />
          </linearGradient>
          <linearGradient id="gradOpened"  x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.35} />
          </linearGradient>
          <linearGradient id="gradReplied" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0.4} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="week" tick={{ fill: labelColor, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: labelColor, fontSize: 11 }} axisLine={false} tickLine={false} width={28} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }} />
        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8, color: labelColor }} />
        <Bar dataKey="sent"    name="Sent"    fill="url(#gradSent)"    radius={[4, 4, 0, 0]} />
        <Bar dataKey="opened"  name="Opened"  fill="url(#gradOpened)"  radius={[4, 4, 0, 0]} />
        <Bar dataKey="replied" name="Replied" fill="url(#gradReplied)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
