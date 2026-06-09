'use client'

import { useState, useEffect, useCallback } from 'react'
import { Brain, Briefcase, CheckCircle, Clock, Users, Sparkles, Loader2 } from 'lucide-react'
import { ScoreBadge, StatusBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { CVUploadZone } from '@/components/hr/CVUploadZone'
import { PageHeader } from '@/components/layout/PageHeader'
import type { Candidate, Job } from '@/types'

const ACCENT = '#60a5fa'

export default function ScreeningPage() {
  const [jobs,       setJobs]       = useState<Job[]>([])
  const [recents,    setRecents]    = useState<Candidate[]>([])
  const [loading,    setLoading]    = useState(true)
  const [selectedJobId, setSelectedJobId] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('/api/hr/jobs').then(r => r.json()),
      fetch('/api/hr/candidates').then(r => r.json()),
    ]).then(([jobsData, candsData]) => {
      if (jobsData.success) {
        const all      = jobsData.data as Job[]
        setJobs(all)
        const openJobs = all.filter(j => j.status === 'open')
        if (openJobs.length > 0) setSelectedJobId(openJobs[0].id)
      }
      if (candsData.success) {
        // Show 10 most recent
        const sorted = (candsData.data as Candidate[])
          .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
          .slice(0, 10)
        setRecents(sorted)
      }
    }).finally(() => setLoading(false))
  }, [])

  const handleCandidateScreened = useCallback((candidate: Candidate) => {
    setRecents(prev => [candidate, ...prev].slice(0, 10))
    // Also bump the candidateCount on the selected job
    setJobs(prev => prev.map(j =>
      j.id === candidate.jobId
        ? { ...j, candidateCount: j.candidateCount + 1 }
        : j
    ))
  }, [])

  const openJobs      = jobs.filter(j => j.status === 'open')
  const selectedJob   = jobs.find(j => j.id === selectedJobId)
  const totalScreened = recents.length
  const avgScore      = totalScreened > 0
    ? Math.round(recents.reduce((a, c) => a + c.aiScore, 0) / totalScreened)
    : 0

  return (
    <div className="space-y-8">

      {/* ── Banner ── */}
      <PageHeader
        title="CV Multi-Parser & AI Screening"
        subtitle="Upload CVs and let Claude AI score candidates against the active job description"
        icon={<Brain size={25} />}
        accent={ACCENT}
        gradient="linear-gradient(135deg, #0c1a3a 0%, #1e3a5f 40%, #1e40af 75%, #2563eb 100%)"
        stats={[
          { label: 'Open Roles', value: openJobs.length },
          { label: 'Screened',   value: totalScreened   },
          { label: 'AI Powered', value: '100%'          },
        ]}
      />

      {/* ══ KPI CARDS ══════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        {[
          {
            label:  'Open Roles',
            value:  loading ? '—' : openJobs.length,
            badge:  'Active positions',
            sub:    'ready to screen',
            accent: '#60a5fa',
            icon:   <Briefcase size={25} />,
          },
          {
            label:  'CVs Screened',
            value:  loading ? '—' : totalScreened,
            badge:  `${avgScore}% avg score`,
            sub:    'average match score',
            accent: '#34d399',
            icon:   <Brain size={25} />,
          },
          {
            label:  'AI Powered',
            value:  '100%',
            badge:  'Claude Haiku',
            sub:    'scoring engine',
            accent: '#a78bfa',
            icon:   <Sparkles size={25} />,
          },
        ].map((s, i) => (
          <div key={s.label} className="glass relative overflow-hidden"
            style={{ padding: '28px', borderLeft: `3px solid ${s.accent}`, animationDelay: `${i * 60}ms` }}>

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

      {/* ══ STEP 1 — Select Job ══════════════════════════════ */}
      <div className="glass" style={{ padding: '28px', borderLeft: '3px solid #60a5fa' }}>

        <div className="flex items-center justify-between mb-7">
          <div>
            <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Select Job Position</p>
            <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>
              Choose which role to screen candidates against
            </p>
          </div>
          <span className="text-[12px] font-bold px-4 py-2 rounded-xl shrink-0"
            style={{ background: 'rgba(96,165,250,0.10)', color: ACCENT, border: '1px solid rgba(96,165,250,0.22)' }}>
            {openJobs.length} open roles
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 gap-3" style={{ color: 'var(--muted)' }}>
            <Loader2 size={20} className="animate-spin" style={{ color: ACCENT }} />
            <span className="text-[14px]">Loading roles…</span>
          </div>
        ) : openJobs.length === 0 ? (
          <p className="text-center py-12 text-[14px]" style={{ color: 'var(--muted)' }}>
            No open roles — create a job position first.
          </p>
        ) : (
          <>
            {/* Job option cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-7">
              {openJobs.map(j => {
                const active = j.id === selectedJobId
                return (
                  <button key={j.id} onClick={() => setSelectedJobId(j.id)}
                    className="text-left p-6 rounded-2xl transition-all duration-200 hover:scale-[1.01]"
                    style={{
                      background: active ? 'rgba(96,165,250,0.10)' : 'rgba(255,255,255,0.03)',
                      border:     active ? '2px solid rgba(96,165,250,0.55)' : '1px solid rgba(255,255,255,0.08)',
                      boxShadow:  active ? '0 0 28px rgba(96,165,250,0.16), inset 0 1px 0 rgba(96,165,250,0.12)' : 'none',
                    }}>

                    <div className="flex items-start justify-between gap-2 mb-5">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          background: active ? 'rgba(96,165,250,0.20)' : 'rgba(255,255,255,0.07)',
                          color:      active ? ACCENT : 'var(--muted)',
                          border:     active ? '1px solid rgba(96,165,250,0.30)' : '1px solid rgba(255,255,255,0.07)',
                        }}>
                        <Briefcase size={25} />
                      </div>
                      {active
                        ? <CheckCircle size={25} style={{ color: ACCENT, flexShrink: 0 }} />
                        : <span className="w-5 h-5 rounded-full border-2 shrink-0 mt-0.5"
                            style={{ borderColor: 'rgba(255,255,255,0.12)' }} />
                      }
                    </div>

                    <p className="text-[14.5px] font-bold leading-snug mb-2"
                      style={{ color: active ? ACCENT : 'var(--foreground)' }}>
                      {j.title}
                    </p>
                    <p className="text-[12.5px] mb-4" style={{ color: 'var(--muted)' }}>{j.department}</p>

                    <div className="flex items-center gap-2">
                      <Users size={25} style={{ color: active ? ACCENT : 'var(--muted)' }} />
                      <span className="text-[12px] font-semibold"
                        style={{ color: active ? ACCENT : 'var(--muted)' }}>
                        {j.candidateCount} candidates
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Skills panel */}
            {selectedJob && (
              <div className="p-6 rounded-2xl"
                style={{ background: 'rgba(96,165,250,0.05)', border: '1px solid rgba(96,165,250,0.16)' }}>
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles size={25} style={{ color: ACCENT }} />
                  <p className="text-[12px] font-bold uppercase tracking-widest" style={{ color: ACCENT }}>
                    Required Skills — {selectedJob.title}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {selectedJob.requiredSkills.length === 0
                    ? <span className="text-[13px]" style={{ color: 'var(--muted)' }}>No skills specified</span>
                    : selectedJob.requiredSkills.map(skill => (
                        <span key={skill}
                          className="text-[12.5px] font-medium px-3.5 py-2 rounded-xl"
                          style={{ background: 'rgba(96,165,250,0.12)', color: ACCENT, border: '1px solid rgba(96,165,250,0.22)' }}>
                          {skill}
                        </span>
                      ))
                  }
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ══ STEP 2 + RECENTLY SCREENED ═════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">

        {/* ── Upload (left 3/5) ── */}
        <div className="xl:col-span-3 glass" style={{ padding: '28px', borderLeft: '3px solid #60a5fa' }}>
          <div className="mb-7">
            <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Upload CVs</p>
            <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>
              PDF only · async Claude AI scoring · creates candidate profile automatically
            </p>
          </div>
          {selectedJobId ? (
            <CVUploadZone
              selectedJobId={selectedJobId}
              selectedJobTitle={selectedJob?.title ?? ''}
              onCandidateScreened={handleCandidateScreened}
            />
          ) : (
            <div className="flex items-center justify-center py-16 text-[14px]" style={{ color: 'var(--muted)' }}>
              Select a job position above to enable CV upload.
            </div>
          )}
        </div>

        {/* ── Recently Screened (right 2/5) ── */}
        <div className="xl:col-span-2 glass overflow-hidden" style={{ padding: 0 }}>

          <div className="flex items-center justify-between px-7 py-6"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <div>
              <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Recently Screened</p>
              <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>
                {loading ? 'Loading…' : `${totalScreened} AI-scored candidates`}
              </p>
            </div>
          </div>

          <div className="overflow-y-auto" style={{ maxHeight: '600px', scrollbarWidth: 'none' }}>
            {loading ? (
              <div className="flex items-center justify-center py-16 gap-3" style={{ color: 'var(--muted)' }}>
                <Loader2 size={18} className="animate-spin" style={{ color: ACCENT }} />
                <span className="text-[13px]">Loading…</span>
              </div>
            ) : recents.length === 0 ? (
              <div className="flex items-center justify-center py-16 text-[13px]"
                style={{ color: 'var(--muted)' }}>
                No candidates screened yet.
              </div>
            ) : recents.map((c, i) => {
              const job        = jobs.find(j => j.id === c.jobId)
              const scoreColor = c.aiScore >= 80 ? '#34d399' : c.aiScore >= 50 ? '#fbbf24' : '#f87171'
              return (
                <div key={c.id}
                  className="flex items-center gap-4 px-7 py-5 transition-colors duration-100 cursor-default"
                  style={{ borderBottom: i < recents.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.025)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

                  <Avatar initials={c.name} size="md" />

                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-bold leading-none truncate mb-1.5"
                      style={{ color: 'var(--foreground)' }}>
                      {c.name}
                    </p>
                    <p className="text-[12.5px] truncate mb-2" style={{ color: 'var(--muted)' }}>
                      {job?.title ?? '—'}
                    </p>
                    <StatusBadge status={c.status} />
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <ScoreBadge score={c.aiScore} />
                    <div className="w-16 h-2.5 rounded-full overflow-hidden"
                      style={{ background: 'rgba(255,255,255,0.07)' }}>
                      <div className="h-full rounded-full"
                        style={{ width: `${c.aiScore}%`, background: scoreColor }} />
                    </div>
                    <span className="text-[11.5px] flex items-center gap-1.5 font-medium"
                      style={{ color: 'var(--muted)' }}>
                      <Clock size={25} />
                      {new Date(c.uploadedAt).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}
