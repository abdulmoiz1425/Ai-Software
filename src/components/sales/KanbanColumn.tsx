'use client'

import { DragEvent } from 'react'
import { Lead, LeadStage } from '@/types'
import { LeadCard } from './LeadCard'
import { cn } from '@/lib/utils'

const STAGE_CONFIG: Record<LeadStage, { label: string; color: string; bg: string }> = {
  new_lead:  { label: 'New Lead',  color: '#6366f1', bg: 'rgba(99,102,241,0.08)'  },
  contacted: { label: 'Contacted', color: '#60a5fa', bg: 'rgba(96,165,250,0.08)'  },
  qualified: { label: 'Qualified', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)'  },
  converted: { label: 'Converted', color: '#10b981', bg: 'rgba(16,185,129,0.08)'  },
}

interface Props {
  stage: LeadStage
  leads: Lead[]
  draggingId: string | null
  dropTarget: LeadStage | null
  onDragStart: (e: DragEvent, id: string, fromStage: LeadStage) => void
  onDragEnd: () => void
  onDragOver: (e: DragEvent, stage: LeadStage) => void
  onDrop: (e: DragEvent, stage: LeadStage) => void
  onLeadClick: (lead: Lead) => void
}

export function KanbanColumn({
  stage, leads, draggingId, dropTarget,
  onDragStart, onDragEnd, onDragOver, onDrop, onLeadClick,
}: Props) {
  const cfg       = STAGE_CONFIG[stage]
  const isTarget  = dropTarget === stage
  const totalScore = leads.length ? Math.round(leads.reduce((s, l) => s + l.aiScore, 0) / leads.length) : 0

  return (
    <div
      className="flex flex-col gap-3 min-w-[260px] flex-1"
      onDragOver={e => onDragOver(e, stage)}
      onDrop={e => onDrop(e, stage)}
    >
      {/* Column header */}
      <div
        className="flex items-center justify-between px-4 py-3 rounded-xl"
        style={{ background: cfg.bg, border: `1px solid ${cfg.color}30` }}
      >
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: cfg.color }} />
          <span className="font-semibold text-sm" style={{ color: cfg.color }}>{cfg.label}</span>
        </div>
        <div className="flex items-center gap-2">
          {leads.length > 0 && (
            <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
              avg {totalScore}%
            </span>
          )}
          <span
            className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center"
            style={{ background: `${cfg.color}22`, color: cfg.color }}
          >
            {leads.length}
          </span>
        </div>
      </div>

      {/* Drop area */}
      <div
        className="flex-1 flex flex-col gap-2.5 rounded-xl p-2 min-h-40 transition-all duration-150"
        style={{
          background: isTarget ? `${cfg.color}08` : 'transparent',
          border: isTarget ? `2px dashed ${cfg.color}60` : '2px dashed transparent',
          outline: isTarget ? `2px solid ${cfg.color}40` : 'none',
        }}
      >
        {leads.length === 0 && !isTarget && (
          <div className="flex-1 flex items-center justify-center text-xs rounded-lg" style={{ color: 'var(--muted)' }}>
            Drop leads here
          </div>
        )}
        {leads.map(lead => (
          <LeadCard
            key={lead.id}
            lead={lead}
            isDragging={draggingId === lead.id}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onClick={onLeadClick}
          />
        ))}
      </div>
    </div>
  )
}
