'use client'

import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { SCORE_DISTRIBUTION } from '@/lib/mock-data'

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { payload: { label: string; count: number; pct: number } }[] }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div style={{
      background: '#0d1525', border: '1px solid rgba(255,255,255,0.10)',
      padding: '8px 12px', borderRadius: 10, fontSize: 11,
      boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
    }}>
      <p style={{ color: 'white', fontWeight: 700 }}>{d.label}</p>
      <p style={{ color: '#64748b' }}>{d.count} candidates ({d.pct}%)</p>
    </div>
  )
}

export function ScoreDistChart() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const total = SCORE_DISTRIBUTION.reduce((s, d) => s + d.count, 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        {mounted ? (
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={SCORE_DISTRIBUTION}
                cx="50%" cy="50%"
                innerRadius={52} outerRadius={78}
                paddingAngle={3} dataKey="count" strokeWidth={0}
              >
                {SCORE_DISTRIBUTION.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 180 }} />
        )}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-black" style={{ color: 'var(--foreground)' }}>{total}</span>
          <span className="text-[10px] font-medium" style={{ color: 'var(--muted)' }}>Total CVs</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {SCORE_DISTRIBUTION.map(d => (
          <div key={d.range} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: d.color }} />
              <span className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>{d.label}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--muted-bg)' }}>
                <div className="h-full rounded-full" style={{ width: `${d.pct}%`, background: d.color }} />
              </div>
              <span className="text-[11px] font-bold w-7 text-right tabular-nums" style={{ color: 'var(--foreground)' }}>{d.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
