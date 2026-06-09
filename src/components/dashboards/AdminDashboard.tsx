'use client'

import Link from 'next/link'
import {
  Shield, FileText, TrendingUp, BarChart3,
  ArrowUpRight, Database, Cpu, Globe, UserCheck, Zap, CheckCircle,
} from 'lucide-react'
import { DASHBOARD_STATS, MOCK_AUDIT, MOCK_CANDIDATES, MOCK_LEADS } from '@/lib/mock-data'
import { useApp } from '@/context/AppContext'

const ACTION_COLOR: Record<string, string> = {
  CREATE: '#34d399', UPDATE: '#818cf8', DELETE: '#f87171',
  LOGIN: '#64748b', LOGOUT: '#64748b', EXPORT: '#fbbf24', VIEW: '#64748b',
}

function timeAgo(ts: string) {
  const d = Math.floor((Date.now() - new Date(ts).getTime()) / 60000)
  if (d < 60)   return `${d}m ago`
  if (d < 1440) return `${Math.floor(d / 60)}h ago`
  return `${Math.floor(d / 1440)}d ago`
}

export function AdminDashboard() {
  const { user } = useApp()
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const h = new Date().getHours()
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'

  const hiredCount  = MOCK_CANDIDATES.filter(c => c.status === 'hired').length
  const activeLeads = MOCK_LEADS.filter(l => l.stage !== 'converted').length
  const converted   = MOCK_LEADS.filter(l => l.stage === 'converted').length

  return (
    <div className="space-y-8">

      {/* ══ 1. HERO ══════════════════════════════════════════ */}
      <div className="relative rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4338ca 75%, #6366f1 100%)',
          boxShadow: '0 24px 64px rgba(99,102,241,0.35)',
        }}>

        {/* Grid texture */}
        <div className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.4) 1px,transparent 1px)',
            backgroundSize: '32px 32px', opacity: 0.05,
          }} />
        {/* Orbs */}
        <div className="absolute top-0 right-0 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle,rgba(139,92,246,0.35) 0%,transparent 65%)', transform: 'translate(30%,-35%)' }} />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle,rgba(99,102,241,0.2) 0%,transparent 65%)', transform: 'translateY(40%)' }} />

        <div className="relative p-9 sm:p-11">

          {/* Top: avatar + greeting | stat chips */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-7 mb-8">

            {/* Left */}
            <div className="flex items-center gap-5 flex-1 min-w-0">
              <div className="w-[72px] h-[72px] rounded-2xl flex items-center justify-center text-[24px] font-black shrink-0"
                style={{
                  background: 'rgba(255,255,255,0.16)',
                  border: '2px solid rgba(255,255,255,0.28)',
                  color: 'white',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                }}>
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-white/55 text-[14px] font-medium mb-1">{greeting},</p>
                <h2 className="text-[28px] font-black text-white tracking-tight leading-none truncate">{user.name}</h2>
                <div className="flex items-center gap-2 mt-2.5">
                  <span className="w-2 h-2 rounded-full bg-purple-300 animate-pulse shrink-0" />
                  <span className="text-white/50 text-[12.5px] font-medium">Administrator · Full System Access</span>
                </div>
              </div>
            </div>

            {/* Right: stat chips */}
            <div className="flex gap-4 shrink-0 flex-wrap">
              {[
                { label: 'CVs Processed', value: DASHBOARD_STATS.totalCVsScreened.toLocaleString() },
                { label: 'Active Leads',  value: activeLeads },
                { label: 'Hires Made',    value: hiredCount  },
              ].map(s => (
                <div key={s.label} className="text-center px-5 py-4 rounded-2xl min-w-[90px]"
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    border: '1px solid rgba(255,255,255,0.20)',
                    backdropFilter: 'blur(8px)',
                  }}>
                  <p className="text-[28px] font-black text-white leading-none">{s.value}</p>
                  <p className="text-[10.5px] text-white/50 mt-2 font-semibold uppercase tracking-wider leading-tight">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom: system status */}
          <div className="flex flex-wrap gap-2.5 pt-6"
            style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
            {[
              { icon: <Cpu size={25} />,        text: 'Gemini 2.0 Active'  },
              { icon: <Globe size={25} />,       text: 'OpenAI Active'      },
              { icon: <Database size={25} />,    text: 'Database Online'    },
              { icon: <CheckCircle size={25} />, text: 'All Systems Online' },
            ].map(s => (
              <span key={s.text} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.14)' }}>
                <span className="text-purple-300">{s.icon}</span>
                <span className="text-white/75 text-[11.5px] font-semibold">{s.text}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ══ 2. KPI CARDS ══════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        {[
          {
            label: 'CVs Screened',
            value: DASHBOARD_STATS.totalCVsScreened.toLocaleString(),
            badge: '+12.5% this week',
            sub:   'vs last week',
            accent: '#60a5fa',
            icon:  <FileText size={25} />,
          },
          {
            label: 'Active Leads',
            value: activeLeads,
            badge: `${converted} converted`,
            sub:   'total in pipeline',
            accent: '#34d399',
            icon:  <TrendingUp size={25} />,
          },
          {
            label: 'Total Hires',
            value: hiredCount,
            badge: `${DASHBOARD_STATS.activeJobs} open roles`,
            sub:   'positions available',
            accent: '#fbbf24',
            icon:  <UserCheck size={25} />,
          },
        ].map((s, i) => (
          <div key={s.label} className="glass relative overflow-hidden"
            style={{ padding: '28px', borderLeft: `3px solid ${s.accent}`, animationDelay: `${i * 60}ms` }}>

            {/* BG glow */}
            <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full pointer-events-none"
              style={{ background: s.accent, opacity: 0.07, filter: 'blur(32px)' }} />

            <div className="relative">
              {/* Label + icon */}
              <div className="flex items-start justify-between mb-6">
                <p className="text-[12px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                  {s.label}
                </p>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${s.accent}18`, color: s.accent, border: `1px solid ${s.accent}28` }}>
                  {s.icon}
                </div>
              </div>

              {/* Big number */}
              <p className="text-[3rem] font-black leading-none tracking-tight mb-5"
                style={{ color: 'var(--foreground)' }}>
                {s.value}
              </p>

              {/* Sub row */}
              <div className="flex items-center gap-2.5 pt-4"
                style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <span className="text-[11.5px] font-bold px-3 py-1.5 rounded-lg"
                  style={{ background: `${s.accent}15`, color: s.accent }}>
                  {s.badge}
                </span>
                <span className="text-[11.5px]" style={{ color: 'var(--muted)' }}>{s.sub}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ══ 3. RECENT ACTIVITY ════════════════════════════════ */}
      <div className="glass overflow-hidden" style={{ padding: 0, marginBottom: '2rem'}}>

        <div className="flex items-center justify-between px-8 py-6"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div>
            <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Recent Activity</p>
            <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>Live audit trail — latest 7 events</p>
          </div>
          <Link href="/admin/audit"
            className="inline-flex items-center gap-2 text-[13px] font-bold px-4 py-2.5 rounded-xl transition-colors"
            style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--muted)', border: '1px solid rgba(255,255,255,0.09)' }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--foreground)'; e.currentTarget.style.background = 'rgba(255,255,255,0.08)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--muted)';      e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}>
            Full log <ArrowUpRight size={25} />
          </Link>
        </div>

        {MOCK_AUDIT.slice(0, 7).map((entry, i) => {
          const ac = ACTION_COLOR[entry.action] ?? '#64748b'
          return (
            <div key={entry.id}
              className="flex items-center gap-5 px-8 py-5 transition-colors duration-100"
              style={{ borderBottom: i < 6 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.025)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

              {/* Action badge */}
              <span className="shrink-0 text-[11px] font-black px-3 py-1.5 rounded-xl text-center"
                style={{
                  background: `${ac}18`,
                  color: ac,
                  border: `1px solid ${ac}28`,
                  minWidth: '70px',
                  letterSpacing: '0.04em',
                }}>
                {entry.action}
              </span>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[14px] font-bold" style={{ color: 'var(--foreground)' }}>{entry.userName}</span>
                  <span className="text-[13px] truncate" style={{ color: 'var(--muted)' }}>· {entry.target}</span>
                </div>
                <p className="text-[12.5px] truncate" style={{ color: 'var(--muted)' }}>{entry.details}</p>
              </div>

              {/* Time */}
              <span className="text-[12px] tabular-nums shrink-0 font-semibold" style={{ color: 'var(--muted)' }}>
                {timeAgo(entry.timestamp)}
              </span>
            </div>
          )
        })}
      </div>

      {/* ══ 4. DIVISIONS ══════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* HR Division */}
        <div className="glass" style={{ padding: '28px', borderLeft: '3px solid #60a5fa' }}>
          <div className="flex items-center justify-between mb-7">
            <div>
              <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>HR Division</p>
              <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>Recruitment performance</p>
            </div>
            <Link href="/hr/candidates"
              className="inline-flex items-center gap-2 text-[13px] font-bold px-4 py-2.5 rounded-xl"
              style={{ background: 'rgba(96,165,250,0.12)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.22)' }}>
              View all <ArrowUpRight size={25} />
            </Link>
          </div>

          {/* Mini stat grid */}
          <div className="grid grid-cols-4 gap-3 mb-7">
            {[
              { label: 'Total',     value: MOCK_CANDIDATES.length,                                                  color: '#60a5fa' },
              { label: 'Shortlist', value: MOCK_CANDIDATES.filter(c=>c.status==='shortlisted').length,              color: '#818cf8' },
              { label: 'Interview', value: MOCK_CANDIDATES.filter(c=>c.status==='interview_scheduled').length,      color: '#fbbf24' },
              { label: 'Hired',     value: hiredCount,                                                              color: '#34d399' },
            ].map(s => (
              <div key={s.label} className="text-center py-5 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-[26px] font-black tabular-nums leading-none" style={{ color: s.color }}>{s.value}</p>
                <p className="text-[10.5px] mt-2 font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Progress bars */}
          <div className="space-y-4">
            {[
              { label: 'New',       count: MOCK_CANDIDATES.filter(c=>c.status==='new').length,                 color: '#94a3b8' },
              { label: 'Reviewed',  count: MOCK_CANDIDATES.filter(c=>c.status==='reviewed').length,            color: '#818cf8' },
              { label: 'Interview', count: MOCK_CANDIDATES.filter(c=>c.status==='interview_scheduled').length, color: '#fbbf24' },
              { label: 'Hired',     count: hiredCount,                                                          color: '#34d399' },
            ].map(b => (
              <div key={b.label} className="flex items-center gap-4">
                <p className="text-[12.5px] font-medium w-20 shrink-0" style={{ color: 'var(--muted)' }}>{b.label}</p>
                <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <div className="h-full rounded-full"
                    style={{ width: `${(b.count / MOCK_CANDIDATES.length) * 100}%`, background: b.color }} />
                </div>
                <p className="text-[12.5px] font-bold w-5 text-right tabular-nums shrink-0" style={{ color: 'var(--foreground)' }}>{b.count}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sales Division */}
        <div className="glass" style={{ padding: '28px', borderLeft: '3px solid #34d399' }}>
          <div className="flex items-center justify-between mb-7">
            <div>
              <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Sales Division</p>
              <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>Lead pipeline performance</p>
            </div>
            <Link href="/sales/kanban"
              className="inline-flex items-center gap-2 text-[13px] font-bold px-4 py-2.5 rounded-xl"
              style={{ background: 'rgba(52,211,153,0.12)', color: '#34d399', border: '1px solid rgba(52,211,153,0.22)' }}>
              View all <ArrowUpRight size={25} />
            </Link>
          </div>

          {/* Mini stat grid */}
          <div className="grid grid-cols-4 gap-3 mb-7">
            {[
              { label: 'Total',     value: MOCK_LEADS.length,                                              color: '#34d399' },
              { label: 'Qualified', value: MOCK_LEADS.filter(l=>l.stage==='qualified').length,             color: '#fbbf24' },
              { label: 'Converted', value: MOCK_LEADS.filter(l=>l.stage==='converted').length,             color: '#818cf8' },
              { label: 'High Pri.', value: MOCK_LEADS.filter(l=>l.priority==='high').length,               color: '#f87171' },
            ].map(s => (
              <div key={s.label} className="text-center py-5 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-[26px] font-black tabular-nums leading-none" style={{ color: s.color }}>{s.value}</p>
                <p className="text-[10.5px] mt-2 font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Progress bars */}
          <div className="space-y-4">
            {[
              { label: 'New Lead',  count: MOCK_LEADS.filter(l=>l.stage==='new_lead').length,   color: '#94a3b8' },
              { label: 'Contacted', count: MOCK_LEADS.filter(l=>l.stage==='contacted').length,  color: '#60a5fa' },
              { label: 'Qualified', count: MOCK_LEADS.filter(l=>l.stage==='qualified').length,  color: '#fbbf24' },
              { label: 'Won',       count: MOCK_LEADS.filter(l=>l.stage==='converted').length,  color: '#34d399' },
            ].map(b => (
              <div key={b.label} className="flex items-center gap-4">
                <p className="text-[12.5px] font-medium w-20 shrink-0" style={{ color: 'var(--muted)' }}>{b.label}</p>
                <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <div className="h-full rounded-full"
                    style={{ width: `${(b.count / MOCK_LEADS.length) * 100}%`, background: b.color }} />
                </div>
                <p className="text-[12.5px] font-bold w-5 text-right tabular-nums shrink-0" style={{ color: 'var(--foreground)' }}>{b.count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ 5. QUICK ACTIONS ══════════════════════════════════ */}
      <div className="glass" style={{ padding: '28px',marginTop: '2rem' }}>
        <div className="mb-6">
          <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Admin Actions</p>
          <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>System management shortcuts</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {([
            { label: 'Audit Trail',   sub: 'Full activity log',   href: '/admin/audit',   color: '#a78bfa', icon: <Shield size={25} />   },
            { label: 'Analytics',     sub: 'Performance reports', href: '/analytics',     color: '#60a5fa', icon: <BarChart3 size={25} /> },
            { label: 'Notifications', sub: 'Alerts & updates',    href: '/notifications', color: '#34d399', icon: <Zap size={25} />      },
          ] as const).map(a => (
            <Link key={a.href} href={a.href}
              className="flex items-center gap-5 px-5 py-5 rounded-2xl transition-all duration-150"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
              onMouseEnter={e => {
                e.currentTarget.style.background = `${a.color}0e`
                e.currentTarget.style.borderColor = `${a.color}30`
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
              }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{ background: `${a.color}18`, color: a.color, border: `1px solid ${a.color}28` }}>
                {a.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-bold" style={{ color: 'var(--foreground)' }}>{a.label}</p>
                <p className="text-[12px] mt-0.5" style={{ color: 'var(--muted)' }}>{a.sub}</p>
              </div>
              <ArrowUpRight size={25} style={{ color: 'var(--muted)', flexShrink: 0, opacity: 0.5 }} />
            </Link>
          ))}
        </div>
      </div>

    </div>
  )
}
