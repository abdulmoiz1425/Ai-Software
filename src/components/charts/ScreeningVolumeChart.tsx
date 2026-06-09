'use client'

import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import { useTheme } from 'next-themes'
import { SCREENING_VOLUME } from '@/lib/mock-data'

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; fill: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#0d1525', border: '1px solid rgba(255,255,255,0.10)',
      padding: '8px 12px', borderRadius: 10, fontSize: 11,
      boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
    }}>
      <p style={{ color: '#64748b', marginBottom: 6, fontWeight: 600 }}>{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full" style={{ background: p.fill }} />
          <span style={{ color: '#94a3b8' }}>{p.name}:</span>
          <span style={{ color: 'white', fontWeight: 700 }}>{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export function ScreeningVolumeChart() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { theme } = useTheme()
  const isDark     = theme !== 'light'
  const gridColor  = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'
  const labelColor = isDark ? '#475569' : '#94a3b8'

  if (!mounted) return <div style={{ height: 220 }} />

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={SCREENING_VOLUME} barCategoryGap="35%" barGap={4} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="barUploaded" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#6366f1" stopOpacity={0.35} />
          </linearGradient>
          <linearGradient id="barScored" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0.35} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: labelColor, fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: labelColor, fontSize: 10 }} axisLine={false} tickLine={false} width={28} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Legend wrapperStyle={{ fontSize: 10, paddingTop: 8, color: labelColor }} />
        <Bar dataKey="uploaded" name="Uploaded"  fill="url(#barUploaded)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="scored"   name="AI Scored" fill="url(#barScored)"   radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
