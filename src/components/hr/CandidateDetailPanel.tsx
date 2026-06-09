'use client'

import { useState, useEffect } from 'react'
import {
  X, Star, Mail, Phone, Briefcase, GraduationCap,
  Brain, MessageSquare, TrendingUp, TrendingDown, ChevronDown,
} from 'lucide-react'
import { Candidate, CandidateStatus, Job } from '@/types'
import { ScoreBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'

const STATUS_OPTIONS: { value: CandidateStatus; label: string; color: string }[] = [
  { value: 'new',                 label: 'New',                 color: '#818cf8' },
  { value: 'reviewed',            label: 'Reviewed',            color: '#94a3b8' },
  { value: 'shortlisted',         label: 'Shortlisted',         color: '#34d399' },
  { value: 'interview_scheduled', label: 'Interview Scheduled', color: '#fbbf24' },
  { value: 'rejected',            label: 'Rejected',            color: '#f87171' },
  { value: 'hired',               label: 'Hired ✓',             color: '#34d399' },
]

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map(i => (
        <button key={i} onClick={() => onChange(i)}
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform hover:scale-110">
          <Star size={25}
            fill={(hovered || value) >= i ? '#f59e0b' : 'none'}
            color={(hovered || value) >= i ? '#f59e0b' : 'var(--muted)'}
          />
        </button>
      ))}
    </div>
  )
}

interface Props {
  candidate: Candidate | null
  job?: Job
  onClose: () => void
  onStatusChange: (id: string, status: CandidateStatus) => void
  onNotesChange:  (id: string, notes: string) => void
  onRatingChange: (id: string, rating: number) => void
}

export function CandidateDetailPanel({ candidate, job, onClose, onStatusChange, onNotesChange, onRatingChange }: Props) {
  const [notes, setNotes]           = useState('')
  const [statusOpen, setStatusOpen] = useState(false)

  useEffect(() => {
    setNotes(candidate?.interviewNotes ?? '')
    setStatusOpen(false)
  }, [candidate?.id])

  useEffect(() => {
    if (!candidate) return
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [candidate, onClose])

  if (!candidate) return null

  const scoreColor =
    candidate.aiScore >= 80 ? '#34d399' :
    candidate.aiScore >= 50 ? '#fbbf24' :
    '#f87171'

  const currentStatus = STATUS_OPTIONS.find(s => s.value === candidate.status)

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 lg:hidden"
        style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
        onClick={onClose} />

      {/* Drawer */}
      <aside
        className="fixed top-0 right-0 h-full z-50 flex flex-col overflow-hidden animate-slide-in"
        style={{
          width: 'min(520px, 100vw)',
          background: 'var(--sidebar-bg)',
          borderLeft: '1px solid var(--card-border)',
          backdropFilter: 'blur(24px)',
          boxShadow: '-8px 0 40px rgba(0,0,0,0.4)',
        }}>

        {/* ── Header ── */}
        <div className="flex items-center gap-4 px-7 py-6 shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <Avatar initials={candidate.name} size="lg" />
          <div className="flex-1 min-w-0">
            <h2 className="text-[18px] font-black leading-none truncate" style={{ color: 'var(--foreground)' }}>
              {candidate.name}
            </h2>
            <p className="text-[12.5px] mt-1.5 truncate" style={{ color: 'var(--muted)' }}>
              {job?.title ?? 'Unknown Role'}
            </p>
            <p className="text-[12px] mt-0.5 truncate" style={{ color: 'var(--muted)' }}>
              {candidate.email}
            </p>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-opacity hover:opacity-70 shrink-0"
            style={{ background: 'rgba(255,255,255,0.07)', color: 'var(--muted)' }}>
            <X size={25} />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-6" style={{ scrollbarWidth: 'none' }}>

          {/* AI Score */}
          <div className="p-6 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: `${scoreColor}18`, color: scoreColor }}>
                  <Brain size={25} />
                </div>
                <span className="text-[14px] font-bold" style={{ color: 'var(--foreground)' }}>AI Match Score</span>
              </div>
              <ScoreBadge score={candidate.aiScore} />
            </div>
            <div className="h-3 rounded-full overflow-hidden mb-3" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${candidate.aiScore}%`, background: scoreColor }} />
            </div>
            <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--muted)' }}>
              {candidate.aiSummary}
            </p>
          </div>

          {/* Contact info */}
          <div className="space-y-3">
            {[
              { icon: <Mail size={25} />,         value: candidate.email      },
              { icon: <Phone size={25} />,        value: candidate.phone      },
              { icon: <GraduationCap size={25} />,value: candidate.education  },
              { icon: <Briefcase size={25} />,    value: candidate.experience },
            ].map(({ icon, value }) => (
              <div key={value} className="flex items-center gap-3 px-4 py-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: 'var(--muted)' }}>{icon}</span>
                <span className="text-[13px] font-medium" style={{ color: 'var(--foreground)' }}>{value}</span>
              </div>
            ))}
          </div>

          {/* Skills */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--muted)' }}>
              Skills
            </p>
            <div className="flex flex-wrap gap-2">
              {candidate.skills.map(skill => (
                <span key={skill} className="text-[12px] font-medium px-3 py-1.5 rounded-xl"
                  style={{ background: 'rgba(129,140,248,0.12)', color: '#818cf8', border: '1px solid rgba(129,140,248,0.22)' }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-5 rounded-2xl"
              style={{ background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)' }}>
              <div className="flex items-center gap-1.5 mb-3">
                <TrendingUp size={25} style={{ color: '#34d399' }} />
                <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: '#34d399' }}>Strengths</p>
              </div>
              <ul className="space-y-2">
                {candidate.strengths.map(s => (
                  <li key={s} className="text-[12px] flex items-start gap-1.5">
                    <span className="mt-1 shrink-0 w-1.5 h-1.5 rounded-full" style={{ background: '#34d399' }} />
                    <span style={{ color: 'var(--foreground)' }}>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5 rounded-2xl"
              style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)' }}>
              <div className="flex items-center gap-1.5 mb-3">
                <TrendingDown size={25} style={{ color: '#fbbf24' }} />
                <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: '#fbbf24' }}>Weaknesses</p>
              </div>
              <ul className="space-y-2">
                {candidate.weaknesses.map(w => (
                  <li key={w} className="text-[12px] flex items-start gap-1.5">
                    <span className="mt-1 shrink-0 w-1.5 h-1.5 rounded-full" style={{ background: '#fbbf24' }} />
                    <span style={{ color: 'var(--foreground)' }}>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Star rating */}
          <div className="flex items-center justify-between px-4 py-4 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <p className="text-[13.5px] font-bold" style={{ color: 'var(--foreground)' }}>Your Rating</p>
            <StarRating value={candidate.starRating ?? 0} onChange={v => onRatingChange(candidate.id, v)} />
          </div>

          {/* Status */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--muted)' }}>
              Application Status
            </p>
            <div className="relative">
              <button onClick={() => setStatusOpen(v => !v)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl font-semibold transition-opacity hover:opacity-80"
                style={{
                  background: `${currentStatus?.color ?? 'var(--accent)'}12`,
                  border: `1px solid ${currentStatus?.color ?? 'var(--accent)'}30`,
                  color: currentStatus?.color ?? 'var(--foreground)',
                }}>
                <span className="text-[13.5px]">{currentStatus?.label ?? 'Select status'}</span>
                <ChevronDown size={25} style={{ color: 'var(--muted)', transform: statusOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>
              {statusOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 glass-sm z-10 py-1.5 animate-fade-in rounded-xl overflow-hidden">
                  {STATUS_OPTIONS.map(opt => (
                    <button key={opt.value}
                      onClick={() => { onStatusChange(candidate.id, opt.value); setStatusOpen(false) }}
                      className="w-full text-left px-4 py-3 text-[13px] font-semibold hover:opacity-70 transition-opacity"
                      style={{ color: opt.color }}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Interview notes */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare size={25} style={{ color: 'var(--muted)' }} />
              <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                Interview Notes
              </p>
            </div>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              onFocus={e => (e.currentTarget.style.borderColor = 'rgba(129,140,248,0.4)')}
              onBlur={e => { e.currentTarget.style.borderColor = 'var(--card-border)'; onNotesChange(candidate.id, notes) }}
              placeholder="Add interview notes, observations, or feedback…"
              rows={5}
              className="w-full rounded-xl px-4 py-3 text-[13px] resize-none outline-none transition-colors"
              style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--foreground)' }}
            />
            <p className="text-[11px] mt-1.5" style={{ color: 'var(--muted)' }}>Auto-saved on blur</p>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="px-7 py-6 flex gap-3 shrink-0"
          style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <Button variant="secondary" size="md" className="flex-1" onClick={onClose}>Close</Button>
          <Button variant="primary"   size="md" className="flex-1"
            onClick={() => { onStatusChange(candidate.id, 'shortlisted'); onClose() }}>
            Shortlist Candidate
          </Button>
        </div>
      </aside>
    </>
  )
}
