'use client'

import { useState } from 'react'
import { Download, FileText, TrendingUp, Clock, Brain, Users, BarChart3, Target } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { PageHeader } from '@/components/layout/PageHeader'
import { ScreeningVolumeChart } from '@/components/charts/ScreeningVolumeChart'
import { ScoreDistChart } from '@/components/charts/ScoreDistChart'
import { PipelineChart } from '@/components/charts/PipelineChart'
import { TimeSavedChart } from '@/components/charts/TimeSavedChart'
import { AvgScoreByJobChart } from '@/components/charts/AvgScoreByJobChart'
import { ResponseRateChart } from '@/components/charts/ResponseRateChart'
import { TopIndustriesChart } from '@/components/charts/TopIndustriesChart'
import { useApp } from '@/context/AppContext'
import { MOCK_CANDIDATES, MOCK_LEADS, DASHBOARD_STATS, PERIOD_MULTIPLIERS } from '@/lib/mock-data'
import { useToast } from '@/context/ToastContext'

type Period = '7d' | '30d' | '90d'

const PERIODS: { value: Period; label: string }[] = [
  { value: '7d',  label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
]

/* CSV export utility */
function downloadCSV(rows: Record<string, unknown>[], filename: string) {
  const headers = Object.keys(rows[0])
  const csv = [
    headers.join(','),
    ...rows.map(r => headers.map(h => `"${String(r[h]).replace(/"/g, '""')}"`).join(',')),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  URL.revokeObjectURL(url)
}

export default function AnalyticsPage() {
  const { user }      = useApp()
  const { addToast }  = useToast()
  const [period, setPeriod] = useState<Period>('7d')

  const showHR    = user.role === 'hr_operator'    || user.role === 'admin'
  const showSales = user.role === 'sales_operator'  || user.role === 'admin'

  const multiplier = PERIOD_MULTIPLIERS[period]

  /* Scaled summary stats based on selected period */
  const stats = {
    cvsScreened:    Math.round(DASHBOARD_STATS.totalCVsScreened * multiplier / 13),
    avgMatchScore:  72,
    leadConversion: DASHBOARD_STATS.conversionRate,
    hoursSaved:     Math.round(34 * multiplier),
  }

  const exportCandidates = () => {
    const rows = MOCK_CANDIDATES.map(c => ({
      Name: c.name, Email: c.email, Phone: c.phone,
      Job: c.jobId, Score: c.aiScore, Status: c.status,
      Skills: c.skills.join('; '), Uploaded: c.uploadedAt,
    }))
    downloadCSV(rows, `candidates_${period}_${new Date().toISOString().split('T')[0]}.csv`)
    addToast('success', 'Export Complete', `${rows.length} candidates exported to CSV`)
  }

  const exportLeads = () => {
    const rows = MOCK_LEADS.map(l => ({
      Company: l.companyName, Contact: l.contactPerson, Industry: l.industry,
      Score: l.aiScore, Stage: l.stage, Priority: l.priority,
      Budget: l.budgetPotential, Rep: l.assignedRep, LastActivity: l.lastActivity,
    }))
    downloadCSV(rows, `leads_${period}_${new Date().toISOString().split('T')[0]}.csv`)
    addToast('success', 'Export Complete', `${rows.length} leads exported to CSV`)
  }

  const exportPDF = () => {
    addToast('info', 'PDF Export', 'PDF generation will be wired to backend in Step 8.')
  }

  return (
    <div className="space-y-6 max-w-screen-xl mx-auto">

      <PageHeader
        title="Analytics & Reporting"
        subtitle="Performance insights across HR and Sales — export to CSV or PDF"
        icon={<BarChart3 size={25} />}
        accent="#a78bfa"
        gradient="linear-gradient(135deg, #0d0a1e 0%, #1e1545 40%, #3b1f8c 70%, #5b21b6 100%)"
        stats={[
          { label: 'CVs Screened',    value: stats.cvsScreened.toLocaleString() },
          { label: 'Hours Saved',     value: `${stats.hoursSaved}h` },
          { label: 'Lead Conversion', value: `${stats.leadConversion}%` },
        ]}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: 'rgba(255,255,255,0.25)' }}>
              {PERIODS.map(p => (
                <button key={p.value} onClick={() => setPeriod(p.value)}
                  className="px-3 py-2 text-[11px] font-semibold transition-colors"
                  style={{
                    background: period === p.value ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)',
                    color: 'white',
                  }}>
                  {p.label}
                </button>
              ))}
            </div>
            <button onClick={exportCandidates}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-semibold"
              style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.22)', color: 'white' }}>
              <Download size={25} /> Candidates
            </button>
            <button onClick={exportLeads}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-semibold"
              style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.22)', color: 'white' }}>
              <Download size={25} /> Leads
            </button>
          </div>
        }
      />

      {/* ── HR ANALYTICS ── */}
      {showHR && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: 'var(--card-border)' }} />
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
              <FileText size={25} /> HR Analytics
            </div>
            <div className="h-px flex-1" style={{ background: 'var(--card-border)' }} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card padding="md">
              <CardHeader
                title="CV Screening Volume"
                subtitle="Uploaded vs AI Scored · daily"
                icon={<BarChart3 size={25} />}
                action={<Badge variant="accent" size="sm">7-day view</Badge>}
              />
              <ScreeningVolumeChart />
            </Card>

            <Card padding="md">
              <CardHeader
                title="Avg AI Score by Role"
                subtitle="Average match score per job position"
                icon={<Brain size={25} />}
              />
              <AvgScoreByJobChart />
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            <Card padding="md" className="lg:col-span-2">
              <CardHeader
                title="Score Distribution"
                subtitle="High / Medium / Low match breakdown"
                icon={<Target size={25} />}
              />
              <ScoreDistChart />
            </Card>

            <Card padding="md" className="lg:col-span-3">
              <CardHeader
                title="Time Efficiency"
                subtitle="Hours saved vs manual recruitment process"
                icon={<Clock size={25} />}
              />
              <TimeSavedChart />
            </Card>
          </div>
        </div>
      )}

      {/* ── SALES ANALYTICS ── */}
      {showSales && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: 'var(--card-border)' }} />
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
              <TrendingUp size={25} /> Sales Analytics
            </div>
            <div className="h-px flex-1" style={{ background: 'var(--card-border)' }} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card padding="md">
              <CardHeader
                title="Lead Pipeline Funnel"
                subtitle="Stage-by-stage conversion rates"
                icon={<TrendingUp size={25} />}
              />
              <PipelineChart />
            </Card>

            <Card padding="md">
              <CardHeader
                title="Follow-up Response Rate"
                subtitle="Sent → Opened → Replied trends per week"
                icon={<BarChart3 size={25} />}
              />
              <ResponseRateChart />
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            <Card padding="md" className="lg:col-span-3">
              <CardHeader
                title="Top Industries by Lead Score"
                subtitle="Average AI score across all leads by sector"
                icon={<Target size={25} />}
              />
              <TopIndustriesChart />
            </Card>

            <Card padding="md" className="lg:col-span-2">
              <CardHeader
                title="Key Ratios"
                subtitle="Period summary"
                icon={<Users size={25} />}
              />
              <div className="space-y-4 py-2">
                {[
                  { label: 'Open Rate',           value: '68%',  bar: 68, color: '#60a5fa' },
                  { label: 'Reply Rate',           value: '35%',  bar: 35, color: 'var(--success)' },
                  { label: 'Stage Conversion',     value: '24.6%',bar: 24.6, color: 'var(--warning)' },
                  { label: 'High-Priority Leads',  value: '30%',  bar: 30, color: 'var(--danger)' },
                  { label: 'Avg Lead Score',       value: '73%',  bar: 73, color: 'var(--accent)' },
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span style={{ color: 'var(--muted)' }}>{item.label}</span>
                      <span className="font-bold" style={{ color: 'var(--foreground)' }}>{item.value}</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--muted-bg)' }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${item.bar}%`, background: item.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
