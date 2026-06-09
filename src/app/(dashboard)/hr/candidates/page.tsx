'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  Search, ChevronUp, ChevronDown, Eye, Loader2,
  Users, SlidersHorizontal, TrendingUp, CheckCircle, AlertCircle,
} from 'lucide-react'
import { ScoreBadge, StatusBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { CandidateDetailPanel } from '@/components/hr/CandidateDetailPanel'
import { PageHeader } from '@/components/layout/PageHeader'
import { Candidate, CandidateStatus, Job } from '@/types'
import { cn } from '@/lib/utils'

type ScoreFilter = 'all' | 'high' | 'mid' | 'low'
type SortKey     = 'aiScore' | 'name' | 'uploadedAt'

const SCORE_FILTERS: { value: ScoreFilter; label: string; color: string; bg: string }[] = [
  { value: 'all',  label: 'All',     color: 'var(--muted)', bg: 'var(--muted-bg)'        },
  { value: 'high', label: '80–100%', color: '#34d399',      bg: 'rgba(52,211,153,0.10)'  },
  { value: 'mid',  label: '50–79%',  color: '#fbbf24',      bg: 'rgba(251,191,36,0.10)'  },
  { value: 'low',  label: '0–49%',   color: '#f87171',      bg: 'rgba(248,113,113,0.10)' },
]

const ACCENT = '#818cf8'

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [jobs,       setJobs]       = useState<Job[]>([])
  const [loading,    setLoading]    = useState(true)
  const [selected,   setSelected]   = useState<Candidate | null>(null)

  const [search,       setSearch]       = useState('')
  const [jobFilter,    setJobFilter]    = useState('all')
  const [scoreFilter,  setScoreFilter]  = useState<ScoreFilter>('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortKey,      setSortKey]      = useState<SortKey>('aiScore')
  const [sortAsc,      setSortAsc]      = useState(false)

  useEffect(() => {
    Promise.all([
      fetch('/api/hr/candidates').then(r => r.json()),
      fetch('/api/hr/jobs').then(r => r.json()),
    ]).then(([candsData, jobsData]) => {
      if (candsData.success) setCandidates(candsData.data as Candidate[])
      if (jobsData.success)  setJobs(jobsData.data as Job[])
    }).catch(() => {
      // silently swallow — pages work with empty arrays
    }).finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    let list = [...candidates]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.skills.some(s => s.toLowerCase().includes(q))
      )
    }
    if (jobFilter    !== 'all')   list = list.filter(c => c.jobId === jobFilter)
    if (scoreFilter  === 'high')  list = list.filter(c => c.aiScore >= 80)
    if (scoreFilter  === 'mid')   list = list.filter(c => c.aiScore >= 50 && c.aiScore < 80)
    if (scoreFilter  === 'low')   list = list.filter(c => c.aiScore < 50)
    if (statusFilter !== 'all')   list = list.filter(c => c.status === statusFilter)

    list.sort((a, b) => {
      let diff = 0
      if (sortKey === 'aiScore')    diff = a.aiScore - b.aiScore
      if (sortKey === 'name')       diff = a.name.localeCompare(b.name)
      if (sortKey === 'uploadedAt') diff = new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
      return sortAsc ? diff : -diff
    })
    return list
  }, [candidates, search, jobFilter, scoreFilter, statusFilter, sortKey, sortAsc])

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(v => !v)
    else { setSortKey(key); setSortAsc(false) }
  }

  const updateStatus = async (id: string, status: CandidateStatus) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, status } : c))
    setSelected(prev => prev?.id === id ? { ...prev, status } : prev)
    await fetch(`/api/hr/candidates/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => {/* best-effort */})
  }

  const updateNotes = async (id: string, notes: string) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, interviewNotes: notes } : c))
    await fetch(`/api/hr/candidates/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interviewNotes: notes }),
    }).catch(() => {/* best-effort */})
  }

  const updateRating = async (id: string, rating: number) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, starRating: rating } : c))
    setSelected(prev => prev?.id === id ? { ...prev, starRating: rating } : prev)
    await fetch(`/api/hr/candidates/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ starRating: rating }),
    }).catch(() => {/* best-effort */})
  }

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col
      ? (sortAsc ? <ChevronUp size={25} /> : <ChevronDown size={25} />)
      : <ChevronDown size={25} style={{ opacity: 0.3 }} />

  const highCount = candidates.filter(c => c.aiScore >= 80).length
  const midCount  = candidates.filter(c => c.aiScore >= 50 && c.aiScore < 80).length
  const lowCount  = candidates.filter(c => c.aiScore < 50).length

  const COLS: { label: string; key: SortKey | null; w: string }[] = [
    { label: 'Candidate', key: 'name',       w: 'min-w-56' },
    { label: 'Position',  key: null,          w: 'min-w-44' },
    { label: 'AI Score',  key: 'aiScore',     w: 'min-w-32' },
    { label: 'Skills',    key: null,          w: 'min-w-56' },
    { label: 'Status',    key: null,          w: 'min-w-44' },
    { label: 'Uploaded',  key: 'uploadedAt',  w: 'min-w-32' },
    { label: '',          key: null,          w: 'w-16'     },
  ]

  return (
    <div className="space-y-8">

      {/* ── Banner ── */}
      <PageHeader
        title="Candidate Pipeline"
        subtitle="Browse, filter and manage all applicants across every open role"
        icon={<Users size={25} />}
        accent={ACCENT}
        gradient="linear-gradient(135deg, #130d2a 0%, #2d1f60 40%, #4c1d95 70%, #6d28d9 100%)"
        stats={[
          { label: 'Total',      value: candidates.length },
          { label: 'High Match', value: highCount         },
          { label: 'Medium',     value: midCount          },
          { label: 'Low Match',  value: lowCount          },
        ]}
      />

      {/* ══ KPI CARDS ══════════════════════════════════════ */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Candidates', value: candidates.length,      badge: `${filtered.length} filtered`, sub: 'currently shown', accent: '#818cf8', icon: <Users       size={25} /> },
          { label: 'High Match',       value: highCount,              badge: '80–100% score',               sub: 'top candidates',  accent: '#34d399', icon: <CheckCircle size={25} /> },
          { label: 'Medium Match',     value: midCount,               badge: '50–79% score',               sub: 'good potential',  accent: '#fbbf24', icon: <TrendingUp  size={25} /> },
          { label: 'Low Match',        value: lowCount,               badge: '0–49% score',                sub: 'needs review',    accent: '#f87171', icon: <AlertCircle size={25} /> },
        ].map((s, i) => (
          <div key={s.label} className="glass relative overflow-hidden"
            style={{ padding: '28px', borderLeft: `3px solid ${s.accent}`, animationDelay: `${i * 60}ms` }}>
            <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full pointer-events-none"
              style={{ background: s.accent, opacity: 0.07, filter: 'blur(32px)' }} />
            <div className="relative">
              <div className="flex items-start justify-between mb-6">
                <p className="text-[12px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>{s.label}</p>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${s.accent}18`, color: s.accent, border: `1px solid ${s.accent}28` }}>
                  {s.icon}
                </div>
              </div>
              <p className="text-[3rem] font-black leading-none tracking-tight mb-5" style={{ color: 'var(--foreground)' }}>
                {loading ? '—' : s.value}
              </p>
              <div className="flex items-center gap-2.5 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <span className="text-[11.5px] font-bold px-3 py-1.5 rounded-lg"
                  style={{ background: `${s.accent}15`, color: s.accent }}>{s.badge}</span>
                <span className="text-[11.5px]" style={{ color: 'var(--muted)' }}>{s.sub}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ══ PIPELINE SECTION ═══════════════════════════════ */}
      <div className="glass overflow-hidden" style={{ padding: 0, borderLeft: `3px solid ${ACCENT}` }}>

        {/* Section header */}
        <div className="flex items-center justify-between px-8 py-6"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div>
            <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Candidate Pipeline</p>
            <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>
              {loading ? 'Loading…' : (
                <>Showing <span className="font-bold" style={{ color: 'var(--foreground)' }}>{filtered.length}</span> of {candidates.length} candidates</>
              )}
            </p>
          </div>
          <div className="flex gap-2.5 shrink-0">
            {[
              { label: `${highCount} High`, color: '#34d399', bg: 'rgba(52,211,153,0.10)',  border: 'rgba(52,211,153,0.22)'  },
              { label: `${midCount} Mid`,   color: '#fbbf24', bg: 'rgba(251,191,36,0.10)',  border: 'rgba(251,191,36,0.22)'  },
              { label: `${lowCount} Low`,   color: '#f87171', bg: 'rgba(248,113,113,0.10)', border: 'rgba(248,113,113,0.22)' },
            ].map(t => (
              <span key={t.label} className="text-[12px] font-bold px-3 py-1.5 rounded-xl"
                style={{ background: t.bg, color: t.color, border: `1px solid ${t.border}` }}>
                {t.label}
              </span>
            ))}
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-4 items-center px-7 py-5"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.01)' }}>

          <div className="relative flex-1 min-w-64">
            <Search size={25} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search name, email, skills…"
              className="w-full pl-11 pr-5 py-3 rounded-xl text-[13.5px] outline-none"
              style={{ background: 'var(--muted-bg)', color: 'var(--foreground)', border: '1px solid var(--card-border)' }}
            />
          </div>

          <div className="flex gap-2.5">
            {SCORE_FILTERS.map(f => (
              <button key={f.value}
                onClick={() => setScoreFilter(f.value)}
                className="px-4 py-3 rounded-xl text-[13px] font-semibold transition-all"
                style={{
                  background: scoreFilter === f.value ? f.bg    : 'var(--muted-bg)',
                  color:      scoreFilter === f.value ? f.color : 'var(--muted)',
                  border:     scoreFilter === f.value
                    ? `1px solid ${f.color}35`
                    : '1px solid var(--card-border)',
                }}>
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex gap-3 shrink-0">
            <div className="relative">
              <SlidersHorizontal size={25} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--muted)' }} />
              <select value={jobFilter} onChange={e => setJobFilter(e.target.value)}
                className="pl-9 pr-4 py-3 rounded-xl text-[13.5px] outline-none cursor-pointer appearance-none"
                style={{ background: 'var(--muted-bg)', color: 'var(--foreground)', border: '1px solid var(--card-border)' }}>
                <option value="all">All Positions</option>
                {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
              </select>
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="px-4 py-3 rounded-xl text-[13.5px] outline-none cursor-pointer"
              style={{ background: 'var(--muted-bg)', color: 'var(--foreground)', border: '1px solid var(--card-border)' }}>
              <option value="all">All Statuses</option>
              {(['new','reviewed','shortlisted','interview_scheduled','rejected','hired'] as CandidateStatus[]).map(s => (
                <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}>
                {COLS.map(col => (
                  <th key={col.label}
                    className={cn(
                      'text-left px-7 py-5 text-[11.5px] font-bold uppercase tracking-widest select-none',
                      col.w,
                      col.key && 'cursor-pointer hover:opacity-80'
                    )}
                    style={{ color: sortKey === col.key ? ACCENT : 'var(--muted)' }}
                    onClick={() => col.key && toggleSort(col.key)}>
                    <div className="flex items-center gap-2">
                      {col.label}
                      {col.key && <SortIcon col={col.key} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-24">
                    <div className="flex items-center justify-center gap-3" style={{ color: 'var(--muted)' }}>
                      <Loader2 size={20} className="animate-spin" style={{ color: ACCENT }} />
                      <span className="text-[14px]">Loading candidates…</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-24 text-[14.5px]" style={{ color: 'var(--muted)' }}>
                    No candidates match your filters.
                  </td>
                </tr>
              ) : filtered.map((c, i) => {
                const job        = jobs.find(j => j.id === c.jobId)
                const isSelected = selected?.id === c.id
                return (
                  <tr key={c.id}
                    onClick={() => setSelected(c)}
                    className="cursor-pointer transition-colors duration-100"
                    style={{
                      borderBottom: i < filtered.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                      background:   isSelected ? `${ACCENT}10` : 'transparent',
                    }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.025)' }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent' }}>

                    <td className="px-7 py-6">
                      <div className="flex items-center gap-3.5">
                        <Avatar initials={c.name} size="md" />
                        <div>
                          <p className="text-[14.5px] font-bold leading-none" style={{ color: 'var(--foreground)' }}>{c.name}</p>
                          <p className="text-[12.5px] mt-1.5" style={{ color: 'var(--muted)' }}>{c.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-7 py-6">
                      <span className="text-[14px] font-medium" style={{ color: 'var(--foreground)' }}>
                        {job?.title ?? '—'}
                      </span>
                    </td>

                    <td className="px-7 py-6"><ScoreBadge score={c.aiScore} /></td>

                    <td className="px-7 py-6">
                      <div className="flex gap-2 flex-wrap">
                        {c.skills.slice(0, 3).map(s => (
                          <span key={s} className="text-[12px] font-medium px-3 py-1.5 rounded-xl"
                            style={{ background: 'var(--muted-bg)', color: 'var(--muted)', border: '1px solid var(--card-border)' }}>
                            {s}
                          </span>
                        ))}
                        {c.skills.length > 3 && (
                          <span className="text-[12px] font-medium px-3 py-1.5 rounded-xl"
                            style={{ background: 'var(--muted-bg)', color: 'var(--muted)' }}>
                            +{c.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-7 py-6"><StatusBadge status={c.status} /></td>

                    <td className="px-7 py-6">
                      <span className="text-[13px] font-medium" style={{ color: 'var(--muted)' }}>
                        {new Date(c.uploadedAt).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })}
                      </span>
                    </td>

                    <td className="px-7 py-6">
                      <button
                        onClick={e => { e.stopPropagation(); setSelected(c) }}
                        className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:opacity-80"
                        style={{ background: `${ACCENT}12`, color: ACCENT }}>
                        <Eye size={25} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail panel */}
      <CandidateDetailPanel
        candidate={selected ? candidates.find(c => c.id === selected.id) ?? null : null}
        job={selected ? jobs.find(j => j.id === selected?.jobId) : undefined}
        onClose={() => setSelected(null)}
        onStatusChange={updateStatus}
        onNotesChange={updateNotes}
        onRatingChange={updateRating}
      />
    </div>
  )
}
