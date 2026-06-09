'use client'

import { useEffect } from 'react'
import {
  X, Building2, User, Zap, Target, TrendingUp,
  Mail, Phone, MessageSquare, Users, StickyNote,
  ArrowRight, Clock, Brain,
} from 'lucide-react'
import { Lead, LeadStage, Interaction } from '@/types'
import { ScoreBadge, PriorityBadge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

const STAGE_ORDER: LeadStage[] = ['new_lead', 'contacted', 'qualified', 'converted']
const STAGE_LABELS: Record<LeadStage, string> = {
  new_lead: 'New Lead', contacted: 'Contacted', qualified: 'Qualified', converted: 'Converted',
}
const STAGE_COLORS: Record<LeadStage, string> = {
  new_lead: '#6366f1', contacted: '#60a5fa', qualified: '#f59e0b', converted: '#10b981',
}

const INTERACTION_ICONS: Record<Interaction['type'], React.ReactNode> = {
  email:   <Mail size={13} />,
  call:    <Phone size={13} />,
  meeting: <Users size={13} />,
  note:    <StickyNote size={13} />,
}

const EMAIL_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  not_sent:    { label: 'Not Sent',    color: 'var(--muted)' },
  draft_ready: { label: 'Draft Ready', color: 'var(--warning)' },
  sent:        { label: 'Sent',        color: 'var(--accent)' },
  opened:      { label: 'Opened',      color: '#60a5fa' },
  replied:     { label: 'Replied',     color: 'var(--success)' },
}

interface Props {
  lead: Lead | null
  onClose: () => void
  onStageChange: (id: string, stage: LeadStage) => void
}

export function LeadDetailPanel({ lead, onClose, onStageChange }: Props) {
  useEffect(() => {
    if (!lead) return
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [lead, onClose])

  if (!lead) return null

  const currentStageIdx = STAGE_ORDER.indexOf(lead.stage)
  const nextStage       = STAGE_ORDER[currentStageIdx + 1] ?? null
  const emailInfo       = EMAIL_STATUS_LABELS[lead.emailStatus]

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 lg:hidden"
        style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        className="fixed top-0 right-0 h-full z-50 flex flex-col overflow-hidden animate-slide-in"
        style={{
          width: 'min(500px, 100vw)',
          background: 'var(--sidebar-bg)',
          borderLeft: '1px solid var(--card-border)',
          backdropFilter: 'blur(20px)',
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b shrink-0" style={{ borderColor: 'var(--card-border)' }}>
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold shrink-0"
            style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
          >
            {lead.companyName.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-base truncate" style={{ color: 'var(--foreground)' }}>{lead.companyName}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{ background: `${STAGE_COLORS[lead.stage]}20`, color: STAGE_COLORS[lead.stage] }}
              >
                {STAGE_LABELS[lead.stage]}
              </span>
              <PriorityBadge priority={lead.priority} />
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:opacity-70 transition-opacity shrink-0"
            style={{ background: 'var(--muted-bg)', color: 'var(--muted)' }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">

          {/* Pipeline stage tracker */}
          <div>
            <p className="text-xs font-semibold mb-3" style={{ color: 'var(--muted)' }}>PIPELINE STAGE</p>
            <div className="flex items-center gap-1">
              {STAGE_ORDER.map((s, i) => {
                const isPast    = i < currentStageIdx
                const isCurrent = i === currentStageIdx
                const stageColor = STAGE_COLORS[s]
                return (
                  <div key={s} className="flex items-center gap-1 flex-1">
                    <button
                      onClick={() => onStageChange(lead.id, s)}
                      className="flex-1 py-1.5 rounded-lg text-[10px] font-semibold text-center transition-all hover:opacity-80"
                      style={{
                        background: isCurrent ? stageColor : isPast ? `${stageColor}30` : 'var(--muted-bg)',
                        color:      isCurrent ? 'white'    : isPast ? stageColor        : 'var(--muted)',
                      }}
                    >
                      {STAGE_LABELS[s].split(' ')[0]}
                    </button>
                    {i < STAGE_ORDER.length - 1 && (
                      <ArrowRight size={10} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* AI Score breakdown */}
          <div className="glass-sm p-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Brain size={14} style={{ color: 'var(--accent)' }} />
              <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>AI Score Breakdown</p>
              <ScoreBadge score={lead.aiScore} />
            </div>

            {[
              { label: 'Urgency Score',  value: `${lead.urgencyScore}/10`, pct: lead.urgencyScore * 10, color: lead.urgencyScore >= 7 ? 'var(--danger)' : lead.urgencyScore >= 4 ? 'var(--warning)' : 'var(--muted)', icon: <Zap size={12} /> },
              { label: 'Industry Fit',   value: `${lead.industryFit}%`,   pct: lead.industryFit,       color: lead.industryFit >= 80 ? 'var(--success)' : 'var(--warning)',  icon: <Target size={12} /> },
              { label: 'Overall Match',  value: `${lead.aiScore}%`,       pct: lead.aiScore,            color: lead.aiScore >= 80 ? 'var(--success)' : lead.aiScore >= 50 ? 'var(--warning)' : 'var(--danger)', icon: <TrendingUp size={12} /> },
            ].map(m => (
              <div key={m.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-1.5" style={{ color: 'var(--muted)' }}>
                    {m.icon}{m.label}
                  </div>
                  <span className="font-bold" style={{ color: m.color }}>{m.value}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--muted-bg)' }}>
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${m.pct}%`, background: m.color }} />
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between text-xs pt-1">
              <span style={{ color: 'var(--muted)' }}>Budget Potential</span>
              <span className="font-bold px-2 py-0.5 rounded-lg"
                style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
                {lead.budgetPotential}
              </span>
            </div>
          </div>

          {/* Contact & email status */}
          <div className="space-y-2">
            {[
              { icon: <User size={13} />,    label: 'Contact',       value: lead.contactPerson },
              { icon: <Building2 size={13} />,label: 'Industry',     value: lead.industry },
              { icon: <Users size={13} />,   label: 'Assigned Rep',  value: lead.assignedRep },
              { icon: <Clock size={13} />,   label: 'Last Activity', value: new Date(lead.lastActivity).toLocaleDateString('en-MY', { day: 'numeric', month: 'long', year: 'numeric' }) },
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 text-xs">
                <span style={{ color: 'var(--muted)' }}>{icon}</span>
                <span className="w-24 shrink-0" style={{ color: 'var(--muted)' }}>{label}</span>
                <span className="font-medium" style={{ color: 'var(--foreground)' }}>{value}</span>
              </div>
            ))}
            <div className="flex items-center gap-3 text-xs">
              <Mail size={13} style={{ color: 'var(--muted)' }} />
              <span className="w-24 shrink-0" style={{ color: 'var(--muted)' }}>Email Status</span>
              <span className="font-semibold" style={{ color: emailInfo.color }}>{emailInfo.label}</span>
            </div>
          </div>

          {/* Next action */}
          {lead.nextAction && (
            <div className="p-3 rounded-xl flex items-start gap-2.5"
              style={{ background: 'var(--warning-light)', border: '1px solid var(--warning)30' }}>
              <ArrowRight size={14} style={{ color: 'var(--warning)', marginTop: 1, flexShrink: 0 }} />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide mb-0.5" style={{ color: 'var(--warning)' }}>Next Action</p>
                <p className="text-xs font-medium" style={{ color: 'var(--foreground)' }}>{lead.nextAction}</p>
              </div>
            </div>
          )}

          {/* Interaction history */}
          <div>
            <p className="text-xs font-semibold mb-3" style={{ color: 'var(--muted)' }}>INTERACTION HISTORY</p>
            {lead.interactionHistory.length === 0 ? (
              <p className="text-xs italic" style={{ color: 'var(--muted)' }}>No interactions recorded yet.</p>
            ) : (
              <div className="relative space-y-3">
                {/* Vertical line */}
                <div className="absolute left-4 top-4 bottom-4 w-px" style={{ background: 'var(--card-border)' }} />
                {lead.interactionHistory.map(item => (
                  <div key={item.id} className="flex items-start gap-3 relative">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 z-10"
                      style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
                    >
                      {INTERACTION_ICONS[item.type]}
                    </div>
                    <div className="flex-1 min-w-0 glass-sm px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold capitalize" style={{ color: 'var(--foreground)' }}>{item.type}</span>
                        <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
                          {new Date(item.timestamp).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t flex gap-3 shrink-0" style={{ borderColor: 'var(--card-border)' }}>
          <Button variant="secondary" size="sm" className="flex-1" onClick={onClose}>Close</Button>
          {nextStage && (
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              icon={<ArrowRight size={14} />}
              onClick={() => { onStageChange(lead.id, nextStage); onClose() }}
            >
              Move to {STAGE_LABELS[nextStage]}
            </Button>
          )}
        </div>
      </aside>
    </>
  )
}
