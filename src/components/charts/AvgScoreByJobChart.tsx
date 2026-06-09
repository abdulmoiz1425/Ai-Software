'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useTheme } from 'next-themes'
import { AVG_SCORE_BY_JOB } from '@/lib/mock-data'

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="glass-sm px-3 py-2.5 text-xs">
      <p className="font-semibold mb-1" style={{ color: 'var(--foreground)' }}>{d.job}</p>
      <p style={{ color: 'var(--muted)' }}>Avg Score: <span className="font-bold" style={{ color: 'var(--foreground)' }}>{d.avgScore}%</span></p>
      <p style={{ color: 'var(--muted)' }}>Candidates: <span className="font-bold" style={{ color: 'var(--foreground)' }}>{d.candidates}</span></p>
    </div>
  )
}

function barColor(score: number) {
  if (score >= 80) return '#10b981'
  if (score >= 65) return '#f59e0b'
  return '#ef4444'
}

export function AvgScoreByJobChart() {
  const { theme } = useTheme()
  const isDark     = theme === 'dark'
  const gridColor  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
  const labelColor = isDark ? '#94a3b8' : '#64748b'

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={AVG_SCORE_BY_JOB} layout="vertical" margin={{ left: 8, right: 24 }}>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" horizontal={false} />
        <XAxis
          type="number" domain={[0, 100]} unit="%" tickCount={6}
          tick={{ fill: labelColor, fontSize: 11 }} axisLine={false} tickLine={false}
        />
        <YAxis
          type="category" dataKey="job" width={120}
          tick={{ fill: labelColor, fontSize: 10 }} axisLine={false} tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }} />
        <Bar dataKey="avgScore" radius={[0, 6, 6, 0]} maxBarSize={18}>
          {AVG_SCORE_BY_JOB.map((entry, i) => (
            <Cell key={i} fill={barColor(entry.avgScore)} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
