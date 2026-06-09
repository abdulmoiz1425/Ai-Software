'use client'

import { useState, useEffect } from 'react'
import { Briefcase, Plus, Users, Calendar, Pause, Play, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/layout/PageHeader'
import { Job } from '@/types'
import Link from 'next/link'

const DEPT_COLORS: Record<string, string> = {
  Engineering:    '#818cf8',
  Design:         '#c084fc',
  Data:           '#34d399',
  Product:        '#fbbf24',
  Infrastructure: '#f87171',
}

const STATUS_META: Record<string, { label: string; color: string; bg: string; border: string }> = {
  open:   { label: 'Open',   color: '#34d399', bg: 'rgba(52,211,153,0.12)',  border: 'rgba(52,211,153,0.28)'  },
  paused: { label: 'Paused', color: '#fbbf24', bg: 'rgba(251,191,36,0.12)',  border: 'rgba(251,191,36,0.28)'  },
  closed: { label: 'Closed', color: '#f87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.28)' },
}

const AMBER = '#fbbf24'

export default function JobsPage() {
  const [jobs, setJobs]                 = useState<Job[]>([])
  const [loading, setLoading]           = useState(true)
  const [fetchError, setFetchError]     = useState('')
  const [showCreate, setShowCreate]     = useState(false)
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'paused'>('all')
  const [form, setForm]                 = useState({ title: '', department: '', description: '', skills: '' })
  const [formError, setFormError]       = useState('')
  const [saving, setSaving]             = useState(false)

  useEffect(() => {
    fetch('/api/hr/jobs')
      .then(r => r.json())
      .then(d => {
        if (d.success) setJobs(d.data as Job[])
        else setFetchError(d.error ?? 'Failed to load jobs')
      })
      .catch(() => setFetchError('Network error — check your connection'))
      .finally(() => setLoading(false))
  }, [])

  const openJobs   = jobs.filter(j => j.status === 'open')
  const pausedJobs = jobs.filter(j => j.status === 'paused')
  const totalCands = jobs.reduce((s, j) => s + j.candidateCount, 0)

  const filtered = statusFilter === 'all' ? jobs
    : statusFilter === 'open'   ? openJobs
    : pausedJobs

  const maxCandidates = Math.max(...jobs.map(j => j.candidateCount), 1)

  const handleCreate = async () => {
    if (!form.title.trim() || !form.department.trim()) {
      setFormError('Title and department are required.')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/hr/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title:          form.title.trim(),
          department:     form.department.trim(),
          description:    form.description.trim(),
          requiredSkills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        }),
      })
      const data = await res.json()
      if (data.success) {
        setJobs(prev => [data.data as Job, ...prev])
        setShowCreate(false)
        setForm({ title: '', department: '', description: '', skills: '' })
        setFormError('')
      } else {
        setFormError(data.error ?? 'Failed to create job')
      }
    } catch {
      setFormError('Network error — try again')
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (id: string) => {
    const job = jobs.find(j => j.id === id)
    if (!job) return
    const newStatus = job.status === 'open' ? 'paused' : 'open'

    // Optimistic update
    setJobs(prev => prev.map(j => j.id === id ? { ...j, status: newStatus } : j))

    try {
      const res = await fetch(`/api/hr/jobs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) {
        setJobs(prev => prev.map(j => j.id === id ? { ...j, status: job.status } : j))
      }
    } catch {
      setJobs(prev => prev.map(j => j.id === id ? { ...j, status: job.status } : j))
    }
  }

  return (
    <div className="space-y-8">

      {/* ── Banner ── */}
      <PageHeader
        title="Job Position Manager"
        subtitle="Create and manage open roles — each job has its own candidate pool and AI scoring criteria"
        icon={<Briefcase size={25} />}
        accent={AMBER}
        gradient="linear-gradient(135deg, #1c1508 0%, #3d2d0a 40%, #92400e 75%, #b45309 100%)"
        stats={[
          { label: 'Total Roles', value: jobs.length     },
          { label: 'Open',        value: openJobs.length },
          { label: 'Applicants',  value: totalCands      },
        ]}
        action={
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-bold transition-opacity hover:opacity-85"
            style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.30)', color: 'white' }}>
            <Plus size={25} /> New Job
          </button>
        }
      />

      {/* ══ KPI CARDS ══════════════════════════════════════ */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Roles',      value: jobs.length,     badge: 'All positions',    sub: 'in system',             accent: '#fbbf24', icon: <Briefcase size={25} /> },
          { label: 'Open',             value: openJobs.length, badge: 'Actively hiring',  sub: 'accepting applicants',  accent: '#34d399', icon: <Play      size={25} /> },
          { label: 'Paused',           value: pausedJobs.length, badge: 'On hold',        sub: 'temporarily paused',    accent: '#f87171', icon: <Pause     size={25} /> },
          { label: 'Total Applicants', value: totalCands,      badge: 'Across all roles', sub: 'in candidate pool',     accent: '#60a5fa', icon: <Users     size={25} /> },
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

      {/* ══ JOB LISTINGS SECTION ═══════════════════════════ */}
      <div className="glass" style={{ padding: '28px', borderLeft: '3px solid #fbbf24' }}>

        <div className="flex items-center justify-between mb-7">
          <div>
            <p className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Job Listings</p>
            <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>
              {loading ? 'Loading…' : `Showing ${filtered.length} of ${jobs.length} positions`}
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap shrink-0">
            {([
              { key: 'all',    label: 'All Roles', count: jobs.length       },
              { key: 'open',   label: 'Open',      count: openJobs.length   },
              { key: 'paused', label: 'Paused',    count: pausedJobs.length },
            ] as const).map(f => {
              const active = statusFilter === f.key
              return (
                <button key={f.key} onClick={() => setStatusFilter(f.key)}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all"
                  style={{
                    background: active ? `${AMBER}12` : 'var(--muted-bg)',
                    color:      active ? AMBER         : 'var(--muted)',
                    border:     active ? `1px solid ${AMBER}38` : '1px solid var(--card-border)',
                  }}>
                  {f.label}
                  <span className="text-[11.5px] font-black px-2 py-0.5 rounded-lg"
                    style={{
                      background: active ? `${AMBER}22` : 'rgba(255,255,255,0.06)',
                      color:      active ? AMBER          : 'var(--muted)',
                    }}>
                    {f.count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-24 gap-3" style={{ color: 'var(--muted)' }}>
            <Loader2 size={22} className="animate-spin" style={{ color: AMBER }} />
            <span className="text-[14px]">Loading jobs…</span>
          </div>
        )}

        {/* Error state */}
        {!loading && fetchError && (
          <div className="flex items-center justify-center py-16 text-[14px]" style={{ color: '#f87171' }}>
            {fetchError}
          </div>
        )}

        {/* ── Job Cards Grid ── */}
        {!loading && !fetchError && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.length === 0 ? (
              <p className="col-span-3 text-center py-16 text-[14px]" style={{ color: 'var(--muted)' }}>
                No jobs match the current filter.
              </p>
            ) : filtered.map((job, idx) => {
              const deptColor  = DEPT_COLORS[job.department] ?? '#818cf8'
              const statusMeta = STATUS_META[job.status]     ?? STATUS_META.closed
              const pct        = Math.round((job.candidateCount / maxCandidates) * 100)

              return (
                <div key={job.id}
                  className="glass flex flex-col animate-fade-in-up overflow-hidden transition-all duration-200"
                  style={{ padding: 0, borderLeft: `4px solid ${deptColor}`, animationDelay: `${idx * 55}ms` }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform  = 'translateY(-2px) scale(1.004)'
                    e.currentTarget.style.boxShadow  = `0 0 0 1px ${deptColor}25, 0 12px 40px rgba(0,0,0,0.45)`
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform  = ''
                    e.currentTarget.style.boxShadow  = ''
                  }}>

                  <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none"
                    style={{ background: `radial-gradient(circle at 85% 15%, ${deptColor}12 0%, transparent 65%)` }} />

                  <div className="relative p-7 flex-1 flex flex-col gap-6">
                    <div className="flex items-start gap-4">
                      <div className="rounded-2xl flex items-center justify-center shrink-0"
                        style={{ width: '52px', height: '52px', background: `${deptColor}18`, color: deptColor, border: `1px solid ${deptColor}30` }}>
                        <Briefcase size={25} />
                      </div>
                      <div className="flex-1 min-w-0 pt-0.5">
                        <h3 className="text-[16px] font-black leading-tight mb-2.5" style={{ color: 'var(--foreground)' }}>
                          {job.title}
                        </h3>
                        <span className="inline-block text-[12px] font-bold px-3 py-1.5 rounded-xl"
                          style={{ background: `${deptColor}14`, color: deptColor, border: `1px solid ${deptColor}28` }}>
                          {job.department}
                        </span>
                      </div>
                      <span className="shrink-0 text-[12px] font-bold px-3 py-1.5 rounded-xl mt-0.5"
                        style={{ background: statusMeta.bg, color: statusMeta.color, border: `1px solid ${statusMeta.border}` }}>
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="p-5 rounded-2xl"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <div className="flex items-end justify-between mb-4">
                        <div>
                          <p className="font-black leading-none tabular-nums" style={{ fontSize: '2.6rem', color: deptColor }}>
                            {job.candidateCount}
                          </p>
                          <p className="text-[13px] font-medium mt-2" style={{ color: 'var(--muted)' }}>candidates in pipeline</p>
                        </div>
                        <div className="flex items-center gap-1.5 pb-1" style={{ color: 'var(--muted)' }}>
                          <Calendar size={25} />
                          <span className="text-[12px] font-medium">
                            {new Date(job.createdAt).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: '2-digit' })}
                          </span>
                        </div>
                      </div>
                      <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        <div className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${deptColor}bb 0%, ${deptColor} 100%)` }} />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {job.requiredSkills.slice(0, 4).map(s => (
                        <span key={s} className="text-[12px] font-medium px-3.5 py-1.5 rounded-xl"
                          style={{ background: 'var(--muted-bg)', color: 'var(--muted)', border: '1px solid var(--card-border)' }}>
                          {s}
                        </span>
                      ))}
                      {job.requiredSkills.length > 4 && (
                        <span className="text-[12px] font-medium px-3.5 py-1.5 rounded-xl"
                          style={{ background: `${deptColor}10`, color: deptColor, border: `1px solid ${deptColor}20` }}>
                          +{job.requiredSkills.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="relative px-7 py-5 flex items-center gap-3"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}>
                    <Link href="/hr/candidates" className="flex-1">
                      <button className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-[13px] font-bold transition-all hover:opacity-85"
                        style={{ background: `${deptColor}15`, color: deptColor, border: `1px solid ${deptColor}28` }}>
                        <Users size={25} /> View Candidates
                      </button>
                    </Link>
                    <button onClick={() => toggleStatus(job.id)}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl text-[12.5px] font-bold transition-all hover:opacity-80 shrink-0"
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        color:      job.status === 'open' ? '#fbbf24' : '#34d399',
                        border:     '1px solid rgba(255,255,255,0.10)',
                      }}>
                      {job.status === 'open' ? <><Pause size={25} /> Pause</> : <><Play size={25} /> Reopen</>}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Create Job Modal ── */}
      <Modal
        open={showCreate}
        onClose={() => { setShowCreate(false); setFormError('') }}
        title="Create New Job Position"
        size="md"
        footer={
          <>
            <Button variant="ghost"   size="sm" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating…' : 'Create Position'}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {formError && (
            <div className="px-5 py-4 rounded-xl text-[13px] font-medium"
              style={{ background: 'var(--danger-light)', color: 'var(--danger)', border: '1px solid rgba(248,113,113,0.22)' }}>
              {formError}
            </div>
          )}

          {[
            { label: 'Job Title',  key: 'title',      placeholder: 'e.g. Senior Full-Stack Developer', required: true  },
            { label: 'Department', key: 'department', placeholder: 'e.g. Engineering',                  required: true  },
          ].map(({ label, key, placeholder, required }) => (
            <div key={key}>
              <label className="text-[12px] font-black block mb-2.5 uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                {label}{required && <span style={{ color: '#f87171' }}> *</span>}
              </label>
              <input
                value={form[key as keyof typeof form]}
                onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full px-4 py-3.5 rounded-xl text-[13.5px] outline-none transition-all"
                style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--foreground)' }}
                onFocus={e => (e.currentTarget.style.borderColor = `${AMBER}60`)}
                onBlur={e =>  (e.currentTarget.style.borderColor = 'var(--card-border)')}
              />
            </div>
          ))}

          <div>
            <label className="text-[12px] font-black block mb-2.5 uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Job Description
            </label>
            <textarea
              value={form.description}
              onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe the role and responsibilities…"
              rows={4}
              className="w-full px-4 py-3.5 rounded-xl text-[13.5px] outline-none resize-none transition-all"
              style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--foreground)' }}
              onFocus={e => (e.currentTarget.style.borderColor = `${AMBER}60`)}
              onBlur={e =>  (e.currentTarget.style.borderColor = 'var(--card-border)')}
            />
          </div>

          <div>
            <label className="text-[12px] font-black block mb-2.5 uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Required Skills{' '}
              <span className="normal-case font-medium tracking-normal" style={{ opacity: 0.55 }}>(comma-separated)</span>
            </label>
            <input
              value={form.skills}
              onChange={e => setForm(prev => ({ ...prev, skills: e.target.value }))}
              placeholder="React, TypeScript, Node.js"
              className="w-full px-4 py-3.5 rounded-xl text-[13.5px] outline-none transition-all"
              style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--foreground)' }}
              onFocus={e => (e.currentTarget.style.borderColor = `${AMBER}60`)}
              onBlur={e =>  (e.currentTarget.style.borderColor = 'var(--card-border)')}
            />
          </div>

          {form.skills.trim() && (
            <div className="flex flex-wrap gap-2 px-1">
              {form.skills.split(',').map(s => s.trim()).filter(Boolean).map(s => (
                <span key={s} className="text-[12px] font-medium px-3 py-1.5 rounded-xl"
                  style={{ background: `${AMBER}10`, color: AMBER, border: `1px solid ${AMBER}28` }}>
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
