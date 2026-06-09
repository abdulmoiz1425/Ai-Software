'use client'

import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import { useTheme } from 'next-themes'
import { TIME_EFFICIENCY } from '@/lib/mock-data'

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { dataKey: string; value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null
  const manual = payload.find(p => p.dataKey === 'manual')?.value ?? 0
  const ai     = payload.find(p => p.dataKey === 'ai')?.value ?? 0
  return (
    <div style={{
      background: '#0d1525', border: '1px solid rgba(255,255,255,0.10)',
      padding: '10px 14px', borderRadius: 10, fontSize: 11,
      boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
    }}>
      <p style={{ color: '#64748b', marginBottom: 6, fontWeight: 600 }}>{label}</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
        <span style={{ color: '#94a3b8' }}>Manual:</span>
        <span style={{ color: 'white', fontWeight: 700 }}>{manual}h</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
        <span style={{ color: '#94a3b8' }}>With AI:</span>
        <span style={{ color: 'white', fontWeight: 700 }}>{ai}h</span>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 6 }}>
        <span style={{ color: '#34d399', fontWeight: 800 }}>↓ {manual - ai}h saved</span>
      </div>
    </div>
  )
}

export function TimeSavedChart() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { theme }   = useTheme()
  const isDark      = theme !== 'light'
  const gridColor   = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'
  const labelColor  = isDark ? '#475569' : '#94a3b8'

  const totalSaved = TIME_EFFICIENCY.reduce((s, d) => s + (d.manual - d.ai), 0)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px]" style={{ color: 'var(--muted)' }}>Hours/week — last 4 weeks</p>
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
          style={{ background: 'rgba(52,211,153,0.12)', color: '#34d399' }}>
          ↓ {totalSaved}h saved total
        </span>
      </div>

      {mounted ? (
        <ResponsiveContainer width="100%" height={195}>
          <BarChart data={TIME_EFFICIENCY} barCategoryGap="35%" barGap={6} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="barManual2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={0.85} />
                <stop offset="100%" stopColor="#ef4444" stopOpacity={0.30} />
              </linearGradient>
              <linearGradient id="barAI2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.35} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="week" tick={{ fill: labelColor, fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: labelColor, fontSize: 10 }} axisLine={false} tickLine={false} width={28} unit="h" />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Legend wrapperStyle={{ fontSize: 10, paddingTop: 8, color: labelColor }} />
            <Bar dataKey="manual" name="Manual Process" fill="url(#barManual2)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="ai"     name="With AI"        fill="url(#barAI2)"     radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div style={{ height: 195 }} />
      )}
    </div>
  )
}
