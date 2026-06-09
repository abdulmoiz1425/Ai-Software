'use client'

import { LEAD_PIPELINE } from '@/lib/mock-data'

export function PipelineChart() {
  const max = LEAD_PIPELINE[0].count

  return (
    <div className="space-y-4 py-2">
      {LEAD_PIPELINE.map((item, i) => {
        const pct = Math.round((item.count / LEAD_PIPELINE[0].count) * 100)
        const convPct = i === 0 ? 100 : Math.round((item.count / LEAD_PIPELINE[i - 1].count) * 100)

        return (
          <div key={item.stage} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                <span className="font-medium" style={{ color: 'var(--foreground)' }}>{item.stage}</span>
              </div>
              <div className="flex items-center gap-3">
                {i > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md font-medium"
                    style={{ background: 'var(--muted-bg)', color: 'var(--muted)' }}>
                    {convPct}% conv.
                  </span>
                )}
                <span className="font-bold w-8 text-right" style={{ color: 'var(--foreground)' }}>{item.count}</span>
              </div>
            </div>
            {/* Bar */}
            <div className="h-7 rounded-lg overflow-hidden" style={{ background: 'var(--muted-bg)' }}>
              <div
                className="h-full rounded-lg flex items-center pl-3 transition-all duration-700"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${item.color}cc, ${item.color}66)`,
                  minWidth: 40,
                }}
              >
                <span className="text-[10px] font-bold text-white">{pct}%</span>
              </div>
            </div>
          </div>
        )
      })}

      {/* Total conversion rate */}
      <div className="pt-2 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--card-border)' }}>
        <span style={{ color: 'var(--muted)' }}>Overall Conversion</span>
        <span className="font-bold text-sm" style={{ color: '#10b981' }}>
          {Math.round((LEAD_PIPELINE[3].count / LEAD_PIPELINE[0].count) * 100)}%
        </span>
      </div>
    </div>
  )
}
