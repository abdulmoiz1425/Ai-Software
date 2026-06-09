'use client'

import Link from 'next/link'
import {
  FileText, Briefcase, Users, Upload, ArrowUpRight,
  TrendingUp, CheckCircle, Clock, Star,
} from 'lucide-react'
import { ScreeningVolumeChart } from '@/components/charts/ScreeningVolumeChart'
import { ScoreDistChart }       from '@/components/charts/ScoreDistChart'
import { TimeSavedChart }       from '@/components/charts/TimeSavedChart'
import { DASHBOARD_STATS, MOCK_CANDIDATES, MOCK_JOBS } from '@/lib/mock-data'
import { MOCK_USERS } from '@/context/AppContext'

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  new:                  { label: 'New',         color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' },
  reviewed:             { label: 'Reviewed',    color: '#818cf8', bg: 'rgba(129,140,248,0.12)' },
  shortlisted:          { label: 'Shortlisted', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)'  },
  interview_scheduled:  { label: 'Interview',   color: '#fbbf24', bg: 'rgba(251,191,36,0.12)'  },
  hired:                { label: 'Hired',       color: '#34d399', bg: 'rgba(52,211,153,0.12)'  },
  rejected:             { label: 'Rejected',    color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
}

const W = { score: 54, name: '28%', job: '28%', status: 72 }

export function HRDashboard() {
  const user     = MOCK_USERS.hr_operator
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const h        = new Date().getHours()
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'

  const topCandidates    = [...MOCK_CANDIDATES].sort((a, b) => b.aiScore - a.aiScore).slice(0, 6)
  const openJobs         = MOCK_JOBS.filter(j => j.status === 'open')
  const totalApplicants  = MOCK_JOBS.reduce((s, j) => s + j.candidateCount, 0)
  const shortlistedCount = MOCK_CANDIDATES.filter(c => c.status === 'shortlisted').length
  const hiredCount       = MOCK_CANDIDATES.filter(c => c.status === 'hired').length
  const interviewCount   = MOCK_CANDIDATES.filter(c => c.status === 'interview_scheduled').length

  return (
    <div className="space-y-8">

      {/* ══ 1. HERO ══════════════════════════════════════════ */}
      <div className="relative rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0c1a3a 0%, #1e3a5f 40%, #1e40af 75%, #2563eb 100%)',
          boxShadow: '0 24px 64px rgba(37,99,235,0.35)',
        }}>

        {/* Grid texture */}
        <div className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.4) 1px,transparent 1px)',
            backgroundSize: '32px 32px', opacity: 0.05,
          }} />
        {/* Orbs */}
        <div className="absolute top-0 right-0 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle,rgba(96,165,250,0.35) 0%,transparent 65%)', transform: 'translate(30%,-35%)' }} />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle,rgba(37,99,235,0.2) 0%,transparent 65%)', transform: 'translateY(40%)' }} />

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
                  <span className="w-2 h-2 rounded-full bg-blue-300 animate-pulse shrink-0" />
                  <span className="text-white/50 text-[12.5px] font-medium">HR Operator · Recruitment Hub</span>
                </div>
              </div>
            </div>

            {/* Right: stat chips */}
            <div className="flex gap-4 shrink-0 flex-wrap">
              {[
                { label: 'CVs Screened', value: DASHBOARD_STATS.totalCVsScreened.toLocaleString() },
                { label: 'Open Jobs',    value: openJobs.length   },
                { label: 'Applicants',   value: totalApplicants   },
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

          {/* Bottom: status pills */}
          <div className="flex flex-wrap gap-2.5 pt-6"
            style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
            {[
              { icon: <CheckCircle size={25} />, text: `${shortlistedCount} Shortlisted`        },
              { icon: <Clock size={25} />,       text: `${interviewCount} Interviews Scheduled` },
              { icon: <Star size={25} />,        text: `${hiredCount} Hired This Cycle`         },
              { icon: <TrendingUp size={25} />,  text: `+${DASHBOARD_STATS.weeklyTrend.cvs}% CV Volume` },
            ].map(s => (
              <span key={s.text} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.14)' }}>
                <span className="text-blue-300">{s.icon}</span>
                <span className="text-white/75 text-[11.5px] font-semibold">{s.text}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ══ 2. KPI CARDS ══════════════════════════════════════ */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        {[
          {
            label:  'CVs Screened',
            value:  DASHBOARD_STATS.totalCVsScreened.toLocaleString(),
            badge:  `+${DASHBOARD_STATS.weeklyTrend.cvs}% this week`,
            sub:    'vs last week',
            accent: '#60a5fa',
            icon:   <FileText size={25} />,
          },
          {
            label:  'Open Jobs',
            value:  openJobs.length,
            badge:  `${MOCK_JOBS.filter(j => j.status === 'paused').length} paused`,
            sub:    'total positions',
            accent: '#818cf8',
            icon:   <Briefcase size={25} />,
          },
          {
            label:  'Shortlisted',
            value:  shortlistedCount,
            badge:  `${totalApplicants} applicants`,
            sub:    'total pipeline',
            accent: '#fbbf24',
            icon:   <Users size={25} />,
          },
          {
            label:  'Total Hires',
            value:  hiredCount,
            badge:  `${interviewCount} interviews`,
            sub:    'scheduled this cycle',
            accent: '#34d399',
            icon:   <CheckCircle size={25} />,
          },
        ].map((s, i) => (
          <div key={s.label} className="glass relative overflow-hidden"
            style={{ padding: '28px', borderLeft: `3px solid ${s.accent}`, animationDelay: `${i * 60}ms` }}>

            {/* BG glow */}
            <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full pointer-events-none"
              style={{ background: s.accent, opacity: 0.07, filter: 'blur(32px)' }} />

            <div className="relative">
              <div className="flex items-start justify-between mb-6">
                <p className="text-[12px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                  {s.label}
                </p>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${s.accent}18`, color: s.accent, border: `1px solid ${s.accent}28` }}>
                  {s.icon}
                </div>
              </div>

              <p className="text-[3rem] font-black leading-none tracking-tight mb-5" style={{ color: 'var(--foreground)' }}>
                {s.value}
              </p>

              <div className="flex items-center gap-2.5 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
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

      {/* ══ 3. CHARTS ROW ═════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Screening Volume */}
        <div className="glass lg:col-span-2" style={{ padding: '28px', borderLeft: '3px solid #818cf8' }}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Screening Volume</p>
            <span className="text-[11px] font-bold px-3 py-1.5 rounded-xl"
              style={{ background: 'rgba(129,140,248,0.12)', color: '#818cf8', border: '1px solid rgba(129,140,248,0.20)' }}>
              Last 7 days
            </span>
          </div>
          <p className="text-[13px] mt-1 mb-5" style={{ color: 'var(--muted)' }}>CVs uploaded vs AI-scored per day</p>
          <ScreeningVolumeChart />
        </div>

        {/* Score Distribution */}
        <div className="glass" style={{ padding: '28px', borderLeft: '3px solid #60a5fa' }}>
          <p className="text-[16px] font-black mb-1" style={{ color: 'var(--foreground)' }}>Score Distribution</p>
          <p className="text-[13px] mt-1 mb-5" style={{ color: 'var(--muted)' }}>Match quality breakdown</p>
          <ScoreDistChart />
        </div>
      </div>

      {/* ══ 4. TOP CANDIDATES ═════════════════════════════════ */}
      <div className="glass overflow-hidden" style={{ padding: 0, borderLeft: '3px solid #60a5fa' }}>

        <div className="flex items-center justify-between px-8 py-6"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div>
            <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Top Candidates</p>
            <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>Ranked by AI match score</p>
          </div>
          <Link href="/hr/candidates"
            className="inline-flex items-center gap-2 text-[13px] font-bold px-4 py-2.5 rounded-xl transition-colors"
            style={{ background: 'rgba(96,165,250,0.12)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.22)' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(96,165,250,0.18)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(96,165,250,0.12)' }}>
            All candidates <ArrowUpRight size={25} />
          </Link>
        </div>

        {/* Header row */}
        <div className="flex items-center px-8 py-3 gap-3"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ width: W.score, flexShrink: 0 }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-center" style={{ color: 'var(--muted)' }}>Score</p>
          </div>
          <div style={{ width: W.name, flexShrink: 0 }}>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Name</p>
          </div>
          <div style={{ width: W.job, flexShrink: 0 }}>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Applied For</p>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Top Skills</p>
          </div>
          <div style={{ width: W.status, flexShrink: 0, textAlign: 'center' }}>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Status</p>
          </div>
        </div>

        {topCandidates.map((c, i) => {
          const sm         = STATUS_META[c.status] ?? STATUS_META.new
          const job        = MOCK_JOBS.find(j => j.id === c.jobId)
          const scoreColor = c.aiScore >= 80 ? '#34d399' : c.aiScore >= 60 ? '#fbbf24' : '#f87171'
          return (
            <div key={c.id}
              className="flex items-center px-8 py-4 gap-3 transition-colors duration-100"
              style={{ borderBottom: i < topCandidates.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.025)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

              <div style={{ width: W.score, flexShrink: 0 }} className="text-center">
                <span className="inline-block text-[13px] font-black tabular-nums px-2.5 py-1.5 rounded-lg"
                  style={{ background: `${scoreColor}15`, color: scoreColor }}>
                  {c.aiScore}
                </span>
              </div>

              <div style={{ width: W.name, flexShrink: 0 }} className="min-w-0">
                <p className="text-[13.5px] font-semibold truncate" style={{ color: 'var(--foreground)' }}>{c.name}</p>
                <p className="text-[11px] truncate" style={{ color: 'var(--muted)' }}>{c.email}</p>
              </div>

              <div style={{ width: W.job, flexShrink: 0 }} className="min-w-0">
                <p className="text-[12.5px] truncate" style={{ color: 'var(--foreground)' }}>{job?.title ?? '—'}</p>
                <p className="text-[11px]" style={{ color: 'var(--muted)' }}>{job?.department}</p>
              </div>

              <div style={{ flex: 1, minWidth: 0 }} className="flex flex-wrap gap-1.5">
                {c.skills.slice(0, 3).map(sk => (
                  <span key={sk} className="text-[10.5px] font-medium px-2 py-1 rounded-lg"
                    style={{ background: 'rgba(99,102,241,0.12)', color: '#818cf8' }}>
                    {sk}
                  </span>
                ))}
                {c.skills.length > 3 && (
                  <span className="text-[10.5px] font-medium px-2 py-1 rounded-lg"
                    style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--muted)' }}>
                    +{c.skills.length - 3}
                  </span>
                )}
              </div>

              <div style={{ width: W.status, flexShrink: 0, textAlign: 'center' }}>
                <span className="inline-block text-[10.5px] font-bold px-2.5 py-1 rounded-full"
                  style={{ background: sm.bg, color: sm.color }}>
                  {sm.label}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* ══ 5. OPEN POSITIONS + TIME SAVED ═══════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Open Positions */}
        <div className="glass overflow-hidden lg:col-span-3" style={{ padding: 0, borderLeft: '3px solid #818cf8' }}>
          <div className="flex items-center justify-between px-8 py-6"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <div>
              <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Open Positions</p>
              <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>{openJobs.length} active roles</p>
            </div>
            <Link href="/hr/jobs"
              className="inline-flex items-center gap-2 text-[13px] font-bold px-4 py-2.5 rounded-xl transition-colors"
              style={{ background: 'rgba(129,140,248,0.12)', color: '#818cf8', border: '1px solid rgba(129,140,248,0.22)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(129,140,248,0.18)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(129,140,248,0.12)' }}>
              Job Manager <ArrowUpRight size={25} />
            </Link>
          </div>

          {openJobs.slice(0, 5).map((job, i) => (
            <div key={job.id}
              className="flex items-center gap-5 px-8 py-5 transition-colors duration-100"
              style={{ borderBottom: i < Math.min(openJobs.length, 5) - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.025)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'rgba(129,140,248,0.12)', color: '#818cf8' }}>
                <Briefcase size={25} />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-bold truncate" style={{ color: 'var(--foreground)' }}>{job.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[12px]" style={{ color: 'var(--muted)' }}>{job.department}</span>
                  <span className="text-[12px]" style={{ color: 'var(--muted)' }}>·</span>
                  <span className="text-[12px]" style={{ color: 'var(--muted)' }}>{job.requiredSkills.slice(0, 2).join(', ')}</span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-[16px] font-black tabular-nums" style={{ color: '#60a5fa' }}>{job.candidateCount}</p>
                <p className="text-[11px]" style={{ color: 'var(--muted)' }}>applicants</p>
              </div>

              <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0"
                style={{
                  background: job.status === 'open' ? 'rgba(52,211,153,0.12)' : 'rgba(251,191,36,0.12)',
                  color:      job.status === 'open' ? '#34d399' : '#fbbf24',
                }}>
                {job.status === 'open' ? 'Open' : 'Paused'}
              </span>
            </div>
          ))}
        </div>

        {/* Time Saved */}
        <div className="glass lg:col-span-2" style={{ padding: '28px', borderLeft: '3px solid #34d399' }}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>AI Time Savings</p>
            <TrendingUp size={25} style={{ color: '#34d399' }} />
          </div>
          <p className="text-[13px] mt-1 mb-5" style={{ color: 'var(--muted)' }}>Manual vs AI-assisted screening</p>
          <TimeSavedChart />
        </div>
      </div>

      {/* ══ 6. QUICK ACTIONS ══════════════════════════════════ */}
      <div className="glass" style={{ padding: '28px', marginTop: '2rem' }}>
        <div className="mb-6">
          <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Quick Actions</p>
          <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>HR workflow shortcuts</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {([
            { label: 'Upload CVs',  sub: 'Batch screening',  href: '/hr/screening',  color: '#60a5fa', icon: <Upload size={25} />     },
            { label: 'Candidates',  sub: 'All applications', href: '/hr/candidates', color: '#818cf8', icon: <Users size={25} />      },
            { label: 'Job Manager', sub: 'Roles & postings', href: '/hr/jobs',       color: '#fbbf24', icon: <Briefcase size={25} />  },
            { label: 'Analytics',   sub: 'Recruitment KPIs', href: '/analytics',     color: '#34d399', icon: <TrendingUp size={25} /> },
          ] as const).map(a => (
            <Link key={a.href} href={a.href}
              className="flex items-center gap-5 px-5 py-5 rounded-2xl transition-all duration-150"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
              onMouseEnter={e => {
                e.currentTarget.style.background  = `${a.color}0e`
                e.currentTarget.style.borderColor = `${a.color}30`
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background  = 'rgba(255,255,255,0.03)'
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
