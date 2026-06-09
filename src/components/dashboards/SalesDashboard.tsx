'use client'

import Link from 'next/link'
import {
  TrendingUp, Users, Mail, ArrowUpRight, Target,
  Inbox, PhoneCall, ArrowUp, ArrowDown, BarChart3,
  Zap, CheckCircle2, Loader2,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { CONVERSION_TREND } from '@/lib/mock-data'
import { MOCK_USERS } from '@/context/AppContext'
import { useEffect, useState } from 'react'
import { Lead } from '@/types'

/* ─── stage config ───────────────────────────────────── */
const STAGE: Record<string, { label: string; color: string; bg: string }> = {
  new_lead:  { label: 'New Lead',  color: '#94a3b8', bg: 'rgba(148,163,184,0.14)' },
  contacted: { label: 'Contacted', color: '#60a5fa', bg: 'rgba(96,165,250,0.14)'  },
  qualified: { label: 'Qualified', color: '#fbbf24', bg: 'rgba(251,191,36,0.14)'  },
  converted: { label: 'Won',       color: '#34d399', bg: 'rgba(52,211,153,0.14)'  },
}
const PRI: Record<string, { color: string; label: string }> = {
  high:   { color: '#f87171', label: 'High' },
  medium: { color: '#fbbf24', label: 'Med'  },
  low:    { color: '#64748b', label: 'Low'  },
}
const scoreColor = (n: number) => n >= 80 ? '#34d399' : n >= 60 ? '#fbbf24' : '#f87171'

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#0d1525', border: '1px solid rgba(52,211,153,0.25)',
      padding: '10px 14px', borderRadius: 12, fontSize: 11,
      boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
    }}>
      <p style={{ color: '#64748b', marginBottom: 4 }}>{label}</p>
      <p style={{ color: '#34d399', fontWeight: 800, fontSize: 16 }}>{payload[0].value}%</p>
      <p style={{ color: '#64748b' }}>conversion rate</p>
    </div>
  )
}

const W = { no: 36, company: '27%', industry: '13%', contact: '19%', stage: '15%', score: 64, pri: 52 }

export function SalesDashboard() {
  const user = MOCK_USERS.sales_operator

  const [leads,   setLeads]   = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetch('/api/sales/leads')
      .then(r => r.json())
      .then(d => { if (d.success) setLeads(d.data as Lead[]) })
      .finally(() => setLoading(false))
  }, [])

  const h        = new Date().getHours()
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'

  const total          = leads.length
  const qualified      = leads.filter(l => l.stage === 'qualified').length
  const converted      = leads.filter(l => l.stage === 'converted').length
  const highCount      = leads.filter(l => l.priority === 'high').length
  const avgScore       = total > 0 ? Math.round(leads.reduce((s, l) => s + l.aiScore, 0) / total) : 0
  const conversionRate = total > 0 ? Math.round((converted / total) * 100) : 0

  const topLeads  = [...leads].sort((a, b) => b.aiScore - a.aiScore)
  const chartData = CONVERSION_TREND ?? []

  return (
    <div className="space-y-5">

      {/* ═══════════════════════════════════════════════════
          1. HERO BANNER
      ═══════════════════════════════════════════════════ */}
      <div className="relative rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #052e16 0%, #065f46 35%, #0f766e 65%, #0e7490 100%)',
          boxShadow: '0 20px 60px rgba(5,150,105,0.35), 0 8px 24px rgba(0,0,0,0.3)',
        }}>
        {/* grid texture */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }} />
        {/* glow orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.28) 0%, transparent 65%)', transform: 'translate(30%, -30%)' }} />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.18) 0%, transparent 60%)', transform: 'translateY(40%)' }} />

        <div className="relative p-9 sm:p-11">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            {/* Left: identity */}
            <div className="flex items-center gap-5">
              <div className="w-[72px] h-[72px] rounded-2xl flex items-center justify-center text-2xl font-black shrink-0 select-none"
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  backdropFilter: 'blur(12px)',
                  border: '1.5px solid rgba(255,255,255,0.30)',
                  color: 'white',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.20)',
                }}>
                {user.avatar}
              </div>
              <div>
                <p className="text-white/60 text-xs font-medium tracking-wide">{greeting}</p>
                <h2 className="text-[28px] font-black text-white tracking-tight leading-tight">{user.name}</h2>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                  <span className="text-white/55 text-[12px] font-medium">Sales Operator · Pipeline Active</span>
                </div>
              </div>
            </div>

            {/* Right: quick stats */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {[
                { label: 'Total Leads',  value: loading ? '—' : total          },
                { label: 'Converted',    value: loading ? '—' : converted      },
                { label: 'Avg AI Score', value: loading ? '—' : `${avgScore}%` },
              ].map(s => (
                <div key={s.label} className="text-center px-5 py-3.5 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.10)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.18)' }}>
                  <p className="text-[24px] font-black text-white leading-none">{s.value}</p>
                  <p className="text-[11px] text-white/55 mt-1 font-medium">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom status pills */}
          <div className="mt-6 pt-6 flex flex-wrap gap-2.5"
            style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
            {[
              { icon: <CheckCircle2 size={12} />, text: 'AI Engine Active'                              },
              { icon: <Zap size={12} />,          text: `${highCount} High Priority Leads`              },
              { icon: <TrendingUp size={12} />,   text: `${conversionRate}% Win Rate`                   },
              { icon: <Mail size={12} />,          text: '38% Email Open Rate'                          },
            ].map(s => (
              <div key={s.text} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.15)' }}>
                <span className="text-emerald-300">{s.icon}</span>
                <span className="text-white/80 text-[12px] font-semibold">{s.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          2. KPI CARDS
      ═══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6"
        style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Leads', value: loading ? '—' : total,                    sub: 'In pipeline',                   accent: '#818cf8', icon: <Users size={25} />,      trend: '+4 this week',     up: true  },
          { label: 'Qualified',   value: loading ? '—' : qualified,               sub: `${highCount} high priority`,    accent: '#fbbf24', icon: <Target size={25} />,     trend: '+2 qualified',     up: true  },
          { label: 'Converted',   value: loading ? '—' : converted,               sub: `${conversionRate}% win rate`,   accent: '#34d399', icon: <TrendingUp size={25} />, trend: '+6.2% vs last mo', up: true  },
          { label: 'Emails Sent', value: 48,                                        sub: '38% open rate',                 accent: '#60a5fa', icon: <Mail size={25} />,        trend: '−2 vs last week',  up: false },
        ].map((s, i) => (
          <div key={s.label} className="glass relative overflow-hidden"
            style={{ padding: '28px', animationDelay: `${i * 60}ms`, borderLeft: `3px solid ${s.accent}` }}>
            {/* ambient glow */}
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full pointer-events-none"
              style={{ background: s.accent, opacity: 0.08, filter: 'blur(28px)' }} />
            <div className="relative">
              {/* top row */}
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                  {s.label}
                </p>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${s.accent}18`, color: s.accent }}>
                  {s.icon}
                </div>
              </div>
              {/* big number */}
              <p className="text-[3rem] font-black leading-none tracking-tight" style={{ color: 'var(--foreground)' }}>
                {s.value}
              </p>
              {/* badge chip footer */}
              <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex items-center justify-between">
                  <p className="text-[12px]" style={{ color: 'var(--muted)' }}>{s.sub}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
                    style={{ background: `${s.accent}15`, color: s.accent }}>
                    {s.up ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
                    {s.trend}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════
          3. CHARTS ROW
      ═══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Conversion Trend */}
        <div className="glass lg:col-span-3"
          style={{ padding: '28px', borderLeft: '3px solid #34d399' }}>
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Conversion Trend</h3>
              <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>Lead-to-client rate, last 4 weeks</p>
            </div>
            <div className="text-right">
              <p className="text-[32px] font-black leading-none" style={{ color: '#34d399' }}>
                {loading ? '—' : `${conversionRate}%`}
              </p>
              <p className="text-[11px] font-bold mt-1" style={{ color: '#34d399' }}>↑ +6.2% vs last month</p>
            </div>
          </div>
          <div style={{ height: 200 }}>
            {mounted && <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#34d399" stopOpacity={0.30} />
                    <stop offset="100%" stopColor="#34d399" stopOpacity={0.00} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="week"
                  tick={{ fill: '#4b5563', fontSize: 10, fontWeight: 500 }}
                  axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#4b5563', fontSize: 10 }}
                  axisLine={false} tickLine={false}
                  unit="%" domain={[10, 'auto']} />
                <Tooltip content={<ChartTooltip />}
                  cursor={{ stroke: 'rgba(52,211,153,0.20)', strokeWidth: 1 }} />
                <Area
                  type="monotone" dataKey="rate"
                  stroke="#34d399" strokeWidth={2.5}
                  fill="url(#areaGreen)" dot={false}
                  activeDot={{ r: 5, fill: '#34d399', stroke: '#064e3b', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>}
          </div>
        </div>

        {/* Pipeline Stages */}
        <div className="glass lg:col-span-2"
          style={{ padding: '28px', borderLeft: '3px solid #60a5fa' }}>
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Pipeline Stages</h3>
              <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>Current distribution</p>
            </div>
            <Link href="/sales/kanban"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-3 py-2 rounded-lg"
              style={{ background: 'rgba(52,211,153,0.12)', color: '#34d399', border: '1px solid rgba(52,211,153,0.22)' }}>
              Kanban <ArrowUpRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 gap-2" style={{ color: 'var(--muted)' }}>
              <Loader2 size={16} className="animate-spin" style={{ color: '#34d399' }} />
              <span className="text-[13px]">Loading…</span>
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(STAGE).map(([key, meta]) => {
                const count = leads.filter(l => l.stage === key).length
                const pct   = total > 0 ? Math.round((count / total) * 100) : 0
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: meta.color }} />
                        <p className="text-[13px] font-semibold" style={{ color: 'var(--foreground)' }}>{meta.label}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] font-black tabular-nums" style={{ color: 'var(--foreground)' }}>{count}</span>
                        <span className="text-[11px] font-medium w-8 text-right tabular-nums" style={{ color: 'var(--muted)' }}>{pct}%</span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${meta.color}cc, ${meta.color})` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center justify-between">
              <p className="text-[12px]" style={{ color: 'var(--muted)' }}>Total in pipeline</p>
              <p className="text-[15px] font-black" style={{ color: 'var(--foreground)' }}>{loading ? '—' : `${total} leads`}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          4. TOP PROSPECTS TABLE
      ═══════════════════════════════════════════════════ */}
      <div className="glass overflow-hidden" style={{ padding: 0, borderLeft: '3px solid #34d399' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div>
            <h3 className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Top Prospects</h3>
            <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>Sorted by AI match score</p>
          </div>
          <Link href="/sales/kanban"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-3 py-2 rounded-lg"
            style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--muted)', border: '1px solid rgba(255,255,255,0.08)' }}>
            View all <ArrowUpRight size={13} />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2" style={{ color: 'var(--muted)' }}>
            <Loader2 size={16} className="animate-spin" style={{ color: '#34d399' }} />
            <span className="text-[13px]">Loading prospects…</span>
          </div>
        ) : (
          <>
            {/* Column headers */}
            <div className="flex items-center px-8 py-3 gap-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ width: W.no, flexShrink: 0 }} />
              <div style={{ width: W.company, flexShrink: 0 }}>
                <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Company</p>
              </div>
              <div style={{ width: W.industry, flexShrink: 0 }}>
                <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Industry</p>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Contact</p>
              </div>
              <div style={{ width: W.stage, flexShrink: 0 }}>
                <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Stage</p>
              </div>
              <div style={{ width: W.score, flexShrink: 0, textAlign: 'center' }}>
                <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Score</p>
              </div>
              <div style={{ width: W.pri, flexShrink: 0, textAlign: 'center' }}>
                <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Priority</p>
              </div>
            </div>

            {/* Rows */}
            <div>
              {topLeads.map((lead, i) => {
                const stage = STAGE[lead.stage] ?? STAGE.new_lead
                const pri   = PRI[lead.priority] ?? PRI.low
                return (
                  <div key={lead.id}
                    className="flex items-center px-8 py-4 gap-3 cursor-pointer transition-colors duration-100"
                    style={{ borderBottom: i < topLeads.length - 1 ? '1px solid rgba(255,255,255,0.035)' : 'none' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(52,211,153,0.04)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

                    {/* No. */}
                    <div style={{ width: W.no, flexShrink: 0 }}>
                      <p className="text-center text-[12px] font-bold tabular-nums" style={{ color: 'var(--muted)' }}>{i + 1}</p>
                    </div>

                    {/* Company */}
                    <div style={{ width: W.company, flexShrink: 0 }} className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[12px] font-black shrink-0"
                        style={{ background: `${scoreColor(lead.aiScore)}15`, color: scoreColor(lead.aiScore) }}>
                        {lead.companyName.slice(0, 2).toUpperCase()}
                      </div>
                      <p className="text-[13px] font-semibold truncate" style={{ color: 'var(--foreground)' }}>
                        {lead.companyName}
                      </p>
                    </div>

                    {/* Industry */}
                    <div style={{ width: W.industry, flexShrink: 0 }}>
                      <p className="text-[12px] truncate" style={{ color: 'var(--muted)' }}>{lead.industry}</p>
                    </div>

                    {/* Contact */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="text-[12px] truncate" style={{ color: 'var(--muted)' }}>{lead.contactPerson}</p>
                    </div>

                    {/* Stage */}
                    <div style={{ width: W.stage, flexShrink: 0 }}>
                      <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full"
                        style={{ background: stage.bg, color: stage.color }}>
                        {stage.label}
                      </span>
                    </div>

                    {/* Score */}
                    <div style={{ width: W.score, flexShrink: 0, textAlign: 'center' }}>
                      <span className="text-[15px] font-black tabular-nums" style={{ color: scoreColor(lead.aiScore) }}>
                        {lead.aiScore}%
                      </span>
                    </div>

                    {/* Priority */}
                    <div style={{ width: W.pri, flexShrink: 0, textAlign: 'center' }}>
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: `${pri.color}15`, color: pri.color }}>
                        {pri.label}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════
          5. EMAIL OUTREACH + QUICK ACTIONS
      ═══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Email Outreach */}
        <div className="glass lg:col-span-2"
          style={{ padding: '28px', borderLeft: '3px solid #60a5fa' }}>
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Email Outreach</h3>
              <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>AI-drafted campaign performance</p>
            </div>
            <Link href="/sales/email"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-3 py-2 rounded-lg"
              style={{ background: 'rgba(96,165,250,0.12)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.20)' }}>
              Compose <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {([
              { label: 'Sent',       value: '48',  sub: 'This week',        color: '#60a5fa', icon: <Inbox size={25} />    },
              { label: 'Open Rate',  value: '38%', sub: 'Industry avg 21%', color: '#34d399', icon: <Mail size={25} />     },
              { label: 'Reply Rate', value: '24%', sub: '+3% vs last week', color: '#fbbf24', icon: <BarChart3 size={25} /> },
              { label: 'Meetings',   value: '6',   sub: 'Booked via email', color: '#a78bfa', icon: <PhoneCall size={25} /> },
            ] as const).map(m => (
              <div key={m.label} className="rounded-xl relative overflow-hidden"
                style={{ padding: '18px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="absolute -bottom-4 -right-4 w-16 h-16 rounded-full pointer-events-none"
                  style={{ background: m.color, opacity: 0.07, filter: 'blur(14px)' }} />
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: `${m.color}15`, color: m.color }}>
                    {m.icon}
                  </div>
                  <p className="text-[26px] font-black leading-none tabular-nums" style={{ color: 'var(--foreground)' }}>
                    {m.value}
                  </p>
                  <p className="text-[12px] font-semibold mt-2" style={{ color: 'var(--foreground)' }}>{m.label}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--muted)' }}>{m.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass"
          style={{ padding: '28px', borderLeft: '3px solid #a78bfa' }}>
          <h3 className="text-[16px] font-black mb-1" style={{ color: 'var(--foreground)' }}>Quick Actions</h3>
          <p className="text-[13px] mt-1 mb-6" style={{ color: 'var(--muted)' }}>Jump to key features</p>
          <div className="space-y-3">
            {([
              { label: 'Lead Pipeline', sub: 'Kanban board view',     href: '/sales/kanban',  color: '#34d399', icon: <Target size={25} />    },
              { label: 'Email Engine',  sub: 'Draft & send outreach', href: '/sales/email',   color: '#60a5fa', icon: <Mail size={25} />       },
              { label: 'Analytics',     sub: 'Performance reports',   href: '/analytics',     color: '#818cf8', icon: <BarChart3 size={25} />  },
              { label: 'Notifications', sub: 'Activity & alerts',     href: '/notifications', color: '#fbbf24', icon: <Inbox size={25} />      },
            ] as const).map(a => (
              <Link key={a.href} href={a.href}
                className="flex items-center gap-4 rounded-xl transition-all duration-150"
                style={{ padding: '14px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                onMouseEnter={e => {
                  e.currentTarget.style.background  = `${a.color}0d`
                  e.currentTarget.style.borderColor = `${a.color}25`
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background  = 'rgba(255,255,255,0.03)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${a.color}15`, color: a.color }}>
                  {a.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold" style={{ color: 'var(--foreground)' }}>{a.label}</p>
                  <p className="text-[11px]" style={{ color: 'var(--muted)' }}>{a.sub}</p>
                </div>
                <ArrowUpRight size={16} style={{ color: 'var(--muted)', opacity: 0.5 }} />
              </Link>
            ))}
          </div>
        </div>
      </div>

    </div>
  )
}
