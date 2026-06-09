'use client'

import { useState, useMemo, useEffect, DragEvent } from 'react'
import {
  Search, SlidersHorizontal, KanbanSquare, Loader2,
  Users, TrendingUp, Target, Zap, ArrowUp, ArrowDown,
} from 'lucide-react'
import { KanbanColumn } from '@/components/sales/KanbanColumn'
import { LeadDetailPanel } from '@/components/sales/LeadDetailPanel'
import { Lead, LeadStage, LeadPriority } from '@/types'

const STAGES: LeadStage[] = ['new_lead', 'contacted', 'qualified', 'converted']

type SortOrder = 'score' | 'priority' | 'activity'

const PRIORITY_WEIGHT: Record<LeadPriority, number> = { high: 3, medium: 2, low: 1 }

const today = () => new Date().toISOString().split('T')[0]

export default function KanbanPage() {
  const [leads, setLeads]           = useState<Lead[]>([])
  const [loading, setLoading]       = useState(true)
  const [selected, setSelected]     = useState<Lead | null>(null)
  const [draggingId, setDragging]   = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<LeadStage | null>(null)

  const [search,         setSearch]         = useState('')
  const [priorityFilter, setPriorityFilter] = useState<LeadPriority | 'all'>('all')
  const [industryFilter, setIndustryFilter] = useState('all')
  const [repFilter,      setRepFilter]      = useState('all')
  const [sortOrder,      setSortOrder]      = useState<SortOrder>('score')
  const [showFilters,    setShowFilters]    = useState(false)

  useEffect(() => {
    fetch('/api/sales/leads')
      .then(r => r.json())
      .then(d => { if (d.success) setLeads(d.data as Lead[]) })
      .finally(() => setLoading(false))
  }, [])

  const industries = useMemo(() => ['all', ...Array.from(new Set(leads.map(l => l.industry)))], [leads])
  const reps       = useMemo(() => ['all', ...Array.from(new Set(leads.map(l => l.assignedRep)))], [leads])

  const filtered = useMemo(() => {
    let list = [...leads]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(l =>
        l.companyName.toLowerCase().includes(q) ||
        l.contactPerson.toLowerCase().includes(q) ||
        l.industry.toLowerCase().includes(q)
      )
    }
    if (priorityFilter !== 'all') list = list.filter(l => l.priority === priorityFilter)
    if (industryFilter !== 'all') list = list.filter(l => l.industry === industryFilter)
    if (repFilter      !== 'all') list = list.filter(l => l.assignedRep === repFilter)

    list.sort((a, b) => {
      if (sortOrder === 'score')    return b.aiScore - a.aiScore
      if (sortOrder === 'priority') return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
      return new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime()
    })
    return list
  }, [leads, search, priorityFilter, industryFilter, repFilter, sortOrder])

  const byStage = (stage: LeadStage) => filtered.filter(l => l.stage === stage)

  /* Drag & drop */
  const handleDragStart = (e: DragEvent, id: string, _fromStage: LeadStage) => {
    e.dataTransfer.setData('leadId', id)
    setDragging(id)
  }
  const handleDragOver  = (e: DragEvent, stage: LeadStage) => { e.preventDefault(); setDropTarget(stage) }

  const handleDrop = (e: DragEvent, toStage: LeadStage) => {
    e.preventDefault()
    const id   = e.dataTransfer.getData('leadId')
    const lead = leads.find(l => l.id === id)
    if (!lead || lead.stage === toStage) { setDragging(null); setDropTarget(null); return }

    const newActivity = today()
    // Optimistic update
    setLeads(prev => prev.map(l => l.id === id ? { ...l, stage: toStage, lastActivity: newActivity } : l))
    setSelected(prev => prev?.id === id ? { ...prev, stage: toStage } : prev)
    setDragging(null); setDropTarget(null)

    fetch(`/api/sales/leads/${id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ stage: toStage, lastActivity: newActivity }),
    }).catch(() => {
      // Revert on failure
      setLeads(prev => prev.map(l => l.id === id ? { ...l, stage: lead.stage, lastActivity: lead.lastActivity } : l))
    })
  }

  const handleDragEnd = () => { setDragging(null); setDropTarget(null) }

  const handleStageChange = (id: string, stage: LeadStage) => {
    const lead = leads.find(l => l.id === id)
    if (!lead) return
    const newActivity = today()
    setLeads(prev => prev.map(l => l.id === id ? { ...l, stage, lastActivity: newActivity } : l))
    setSelected(prev => prev?.id === id ? { ...prev, stage } : prev)

    fetch(`/api/sales/leads/${id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ stage, lastActivity: newActivity }),
    }).catch(() => {
      setLeads(prev => prev.map(l => l.id === id ? { ...l, stage: lead.stage, lastActivity: lead.lastActivity } : l))
    })
  }

  /* Stats */
  const totalLeads     = leads.length
  const highPriority   = leads.filter(l => l.priority === 'high').length
  const conversionRate = totalLeads > 0
    ? Math.round((leads.filter(l => l.stage === 'converted').length / totalLeads) * 100)
    : 0
  const avgScore = totalLeads > 0
    ? Math.round(leads.reduce((s, l) => s + l.aiScore, 0) / totalLeads)
    : 0

  return (
    <div className="flex flex-col gap-5 h-full max-w-screen-2xl mx-auto">

      {/* ══ KPI CARDS ══════════════════════════════════════ */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6"
        style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Leads',     value: loading ? '—' : totalLeads,          sub: 'In pipeline',           accent: '#818cf8', icon: <Users      size={25} />, trend: '+4 this week',  up: true  },
          { label: 'High Priority',   value: loading ? '—' : highPriority,        sub: 'Need immediate action', accent: '#f87171', icon: <Zap        size={25} />, trend: '+1 vs last week', up: false },
          { label: 'Conversion Rate', value: loading ? '—' : `${conversionRate}%`,sub: 'Leads to won',          accent: '#34d399', icon: <TrendingUp size={25} />, trend: '+2.1% this mo', up: true  },
          { label: 'Avg AI Score',    value: loading ? '—' : `${avgScore}%`,      sub: 'Across all leads',      accent: '#fbbf24', icon: <Target     size={25} />, trend: 'Stable',        up: true  },
        ].map((s, i) => (
          <div key={s.label} className="glass relative overflow-hidden"
            style={{ padding: '28px', animationDelay: `${i * 60}ms`, borderLeft: `3px solid ${s.accent}` }}>
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full pointer-events-none"
              style={{ background: s.accent, opacity: 0.08, filter: 'blur(28px)' }} />
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>{s.label}</p>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${s.accent}18`, color: s.accent }}>
                  {s.icon}
                </div>
              </div>
              <p className="text-[3rem] font-black leading-none tracking-tight" style={{ color: 'var(--foreground)' }}>
                {s.value}
              </p>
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

      {/* ══ KANBAN BOARD SECTION ═══════════════════════════ */}
      <div className="glass flex flex-col flex-1 min-h-0 overflow-hidden"
        style={{ padding: 0, borderLeft: '3px solid #34d399' }}>

        {/* Section header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-8 py-6"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(52,211,153,0.14)', color: '#34d399' }}>
              <KanbanSquare size={25} />
            </div>
            <div>
              <h3 className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Lead Pipeline</h3>
              <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>
                Drag leads between stages · Click any card for full details
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search leads..."
                className="pl-9 pr-3 py-2.5 rounded-xl text-sm outline-none w-52"
                style={{ background: 'var(--muted-bg)', color: 'var(--foreground)', border: '1px solid var(--card-border)' }}
              />
            </div>

            <button
              onClick={() => setShowFilters(v => !v)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
              style={{
                background: showFilters ? '#34d399' : 'var(--muted-bg)',
                color:      showFilters ? 'white'   : 'var(--muted)',
                border:     showFilters ? '1px solid #34d399' : '1px solid var(--card-border)',
              }}>
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <select
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value as SortOrder)}
              className="px-3 py-2.5 rounded-xl text-sm outline-none cursor-pointer"
              style={{ background: 'var(--muted-bg)', color: 'var(--foreground)', border: '1px solid var(--card-border)' }}>
              <option value="score">Sort: AI Score</option>
              <option value="priority">Sort: Priority</option>
              <option value="activity">Sort: Last Activity</option>
            </select>

            <span className="text-[12px] font-semibold px-3 py-2.5 rounded-xl"
              style={{ background: 'rgba(52,211,153,0.10)', color: '#34d399', border: '1px solid rgba(52,211,153,0.20)' }}>
              {filtered.length} / {totalLeads} leads
            </span>
          </div>
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <div className="flex flex-wrap gap-3 px-8 py-5"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.015)' }}>
            <div className="flex gap-2">
              {(['all', 'high', 'medium', 'low'] as const).map(p => (
                <button key={p} onClick={() => setPriorityFilter(p)}
                  className="px-3.5 py-2 rounded-xl text-[12px] font-semibold transition-all"
                  style={{
                    background: priorityFilter === p ? '#34d399' : 'var(--muted-bg)',
                    color:      priorityFilter === p ? 'white'   : 'var(--muted)',
                    border:     priorityFilter === p ? '1px solid #34d399' : '1px solid var(--card-border)',
                  }}>
                  {p === 'all' ? 'All Priority' : p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>

            <select value={industryFilter} onChange={e => setIndustryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-sm outline-none cursor-pointer"
              style={{ background: 'var(--muted-bg)', color: 'var(--foreground)', border: '1px solid var(--card-border)' }}>
              {industries.map(i => <option key={i} value={i}>{i === 'all' ? 'All Industries' : i}</option>)}
            </select>

            <select value={repFilter} onChange={e => setRepFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-sm outline-none cursor-pointer"
              style={{ background: 'var(--muted-bg)', color: 'var(--foreground)', border: '1px solid var(--card-border)' }}>
              {reps.map(r => <option key={r} value={r}>{r === 'all' ? 'All Reps' : r}</option>)}
            </select>
          </div>
        )}

        {/* Kanban board */}
        {loading ? (
          <div className="flex items-center justify-center py-24 gap-3" style={{ color: 'var(--muted)' }}>
            <Loader2 size={20} className="animate-spin" style={{ color: '#34d399' }} />
            <span className="text-[14px]">Loading leads…</span>
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto p-6 flex-1">
            {STAGES.map(stage => (
              <KanbanColumn
                key={stage}
                stage={stage}
                leads={byStage(stage)}
                draggingId={draggingId}
                dropTarget={dropTarget}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onLeadClick={setSelected}
              />
            ))}
          </div>
        )}
      </div>

      <LeadDetailPanel
        lead={selected ? leads.find(l => l.id === selected.id) ?? null : null}
        onClose={() => setSelected(null)}
        onStageChange={handleStageChange}
      />
    </div>
  )
}
