'use client'

import { DragEvent } from 'react'
import { Building2, User, Calendar, Mail, Zap } from 'lucide-react'
import { Lead, LeadStage } from '@/types'
import { ScoreBadge, PriorityBadge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

const EMAIL_STATUS_DOT: Record<string, string> = {
  not_sent:    'var(--muted)',
  draft_ready: 'var(--warning)',
  sent:        'var(--accent)',
  opened:      '#60a5fa',
  replied:     'var(--success)',
}
const EMAIL_STATUS_LABEL: Record<string, string> = {
  not_sent:    'Not sent',
  draft_ready: 'Draft ready',
  sent:        'Sent',
  opened:      'Opened',
  replied:     'Replied',
}

interface Props {
  lead: Lead
  isDragging: boolean
  onDragStart: (e: DragEvent, id: string, fromStage: LeadStage) => void
  onDragEnd: () => void
  onClick: (lead: Lead) => void
}

export function LeadCard({ lead, isDragging, onDragStart, onDragEnd, onClick }: Props) {
  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, lead.id, lead.stage)}
      onDragEnd={onDragEnd}
      onClick={() => onClick(lead)}
      className={cn(
        'glass-sm p-4 cursor-grab active:cursor-grabbing select-none',
        'hover:scale-[1.01] transition-all duration-150 space-y-3',
        isDragging && 'opacity-40 scale-95'
      )}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0"
            style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
          >
            {lead.companyName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm leading-snug truncate" style={{ color: 'var(--foreground)' }}>
              {lead.companyName}
            </p>
            <p className="text-[11px] truncate" style={{ color: 'var(--muted)' }}>
              {lead.industry}
            </p>
          </div>
        </div>
        <ScoreBadge score={lead.aiScore} />
      </div>

      {/* Contact */}
      <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--muted)' }}>
        <User size={11} />
        <span className="truncate">{lead.contactPerson}</span>
      </div>

      {/* Budget */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5" style={{ color: 'var(--muted)' }}>
          <Zap size={11} style={{ color: 'var(--warning)' }} />
          <span>{lead.budgetPotential}</span>
        </div>
        <PriorityBadge priority={lead.priority} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-[10px] pt-2 border-t" style={{ borderColor: 'var(--card-border)' }}>
        <div className="flex items-center gap-1" style={{ color: 'var(--muted)' }}>
          <Calendar size={10} />
          <span>{new Date(lead.lastActivity).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: EMAIL_STATUS_DOT[lead.emailStatus] }} />
          <span style={{ color: 'var(--muted)' }}>{EMAIL_STATUS_LABEL[lead.emailStatus]}</span>
        </div>
      </div>
    </div>
  )
}
