'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  Mail, Search, Send, FileText, Inbox,
  BookOpen, History, ChevronRight, Check, Circle,
  Sparkles, ArrowUp, ArrowDown, Loader2,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmailEditor } from '@/components/sales/EmailEditor'
import { Lead, EmailStatus, EmailTemplate } from '@/types'
import { useToast } from '@/context/ToastContext'
import { cn } from '@/lib/utils'

/* ─── Email status config ─── */
const EMAIL_STATUS_CONFIG: Record<EmailStatus, { label: string; color: string; icon: React.ReactNode }> = {
  not_sent:    { label: 'Not Sent',    color: 'var(--muted)',    icon: <Circle size={25} />   },
  draft_ready: { label: 'Draft Ready', color: 'var(--warning)',  icon: <FileText size={25} /> },
  sent:        { label: 'Sent',        color: 'var(--accent)',   icon: <Send size={25} />     },
  opened:      { label: 'Opened',      color: '#60a5fa',        icon: <Mail size={25} />     },
  replied:     { label: 'Replied',     color: 'var(--success)', icon: <Check size={25} />    },
}

const STATUS_FILTERS: { value: EmailStatus | 'all'; label: string }[] = [
  { value: 'all',         label: 'All'      },
  { value: 'not_sent',    label: 'Not Sent' },
  { value: 'draft_ready', label: 'Draft'    },
  { value: 'sent',        label: 'Sent'     },
  { value: 'opened',      label: 'Opened'   },
  { value: 'replied',     label: 'Replied'  },
]

const TEMPLATE_TYPE_COLORS: Record<string, string> = {
  intro:    'accent',
  followup: 'warning',
  proposal: 'success',
  meeting:  'muted',
  thankyou: 'danger',
}

type Tab = 'compose' | 'templates' | 'history'

interface HistoryEntry {
  id: string
  leadId: string
  companyName: string
  contactPerson: string
  subject: string
  sentAt: string
  status: EmailStatus
}

export default function EmailEnginePage() {
  const { addToast } = useToast()

  const [leads,     setLeads]     = useState<Lead[]>([])
  const [templates, setTemplates] = useState<EmailTemplate[]>([])
  const [history,   setHistory]   = useState<HistoryEntry[]>([])
  const [loading,   setLoading]   = useState(true)

  const [selected, setSelected]   = useState<Lead | null>(null)
  const [tab, setTab]             = useState<Tab>('compose')
  const [statusFilter, setStatus] = useState<EmailStatus | 'all'>('all')
  const [search, setSearch]       = useState('')
  const [previewTpl, setPreview]  = useState<EmailTemplate | null>(null)

  useEffect(() => {
    Promise.all([
      fetch('/api/sales/leads').then(r => r.json()),
      fetch('/api/sales/email-templates').then(r => r.json()),
      fetch('/api/sales/email-history').then(r => r.json()),
    ]).then(([ld, tp, hs]) => {
      if (ld.success) setLeads(ld.data as Lead[])
      if (tp.success) setTemplates(tp.data as EmailTemplate[])
      if (hs.success) setHistory(hs.data as HistoryEntry[])
    }).finally(() => setLoading(false))
  }, [])

  const filteredLeads = useMemo(() => {
    let list = [...leads]
    if (statusFilter !== 'all') list = list.filter(l => l.emailStatus === statusFilter)
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(l =>
        l.companyName.toLowerCase().includes(q) || l.contactPerson.toLowerCase().includes(q)
      )
    }
    return list
  }, [leads, statusFilter, search])

  const handleSend = (lead: Lead, subject: string, body: string) => {
    const now          = new Date().toISOString()
    const newActivity  = now.split('T')[0]

    // Optimistic update for leads list
    setLeads(prev => prev.map(l =>
      l.id === lead.id
        ? {
            ...l,
            emailStatus:  'sent' as EmailStatus,
            lastActivity: newActivity,
            interactionHistory: [
              ...l.interactionHistory,
              { id: `i_${Date.now()}`, type: 'email' as const, description: subject, timestamp: now },
            ],
          }
        : l
    ))
    // Optimistic history entry
    const entry: HistoryEntry = {
      id: `h_${Date.now()}`, leadId: lead.id, companyName: lead.companyName,
      contactPerson: lead.contactPerson, subject, sentAt: now, status: 'sent',
    }
    setHistory(prev => [entry, ...prev])
    if (selected?.id === lead.id) setSelected(prev => prev ? { ...prev, emailStatus: 'sent' } : null)

    // Persist: update lead + record history
    Promise.all([
      fetch(`/api/sales/leads/${lead.id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          emailStatus:  'sent',
          lastActivity: newActivity,
          addInteraction: { type: 'email', description: subject },
        }),
      }),
      fetch('/api/sales/email-history', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          leadId: lead.id, companyName: lead.companyName,
          contactPerson: lead.contactPerson, subject, body, status: 'sent',
        }),
      }),
    ]).then(([lr, hr]) => Promise.all([lr.json(), hr.json()]))
      .then(([ld, hs]) => {
        if (ld.success) setLeads(prev => prev.map(l => l.id === lead.id ? ld.data : l))
        if (hs.success) setHistory(prev => prev.map(h => h.id === entry.id ? hs.data : h))
      })
      .catch(() => {
        // Revert on failure
        setLeads(prev => prev.map(l => l.id === lead.id ? lead : l))
        setHistory(prev => prev.filter(h => h.id !== entry.id))
      })

    addToast('success', 'Email Sent', `Sent to ${lead.contactPerson} at ${lead.companyName}`)
  }

  const handleSaveDraft = (lead: Lead, _subject: string, _body: string) => {
    setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, emailStatus: 'draft_ready' as EmailStatus } : l))
    if (selected?.id === lead.id) setSelected(prev => prev ? { ...prev, emailStatus: 'draft_ready' } : null)

    fetch(`/api/sales/leads/${lead.id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ emailStatus: 'draft_ready' }),
    }).catch(() => {
      setLeads(prev => prev.map(l => l.id === lead.id ? lead : l))
    })

    addToast('info', 'Draft Saved', `Draft saved for ${lead.companyName}`)
  }

  /* Stats */
  const sentCount    = leads.filter(l => ['sent', 'opened', 'replied'].includes(l.emailStatus)).length
  const repliedCount = leads.filter(l => l.emailStatus === 'replied').length
  const draftCount   = leads.filter(l => l.emailStatus === 'draft_ready').length
  const pendingCount = leads.filter(l => l.emailStatus === 'not_sent').length

  const TABS = [
    { id: 'compose'   as Tab, label: 'Compose',   icon: <Mail size={15} />     },
    { id: 'templates' as Tab, label: 'Templates', icon: <BookOpen size={15} /> },
    { id: 'history'   as Tab, label: 'History',   icon: <History size={15} />  },
  ]

  return (
    <div className="flex flex-col h-full gap-5 max-w-screen-xl mx-auto">

      {/* ═══════════════════════════════════════════════════
          KPI CARDS
      ═══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6"
        style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        {[
          { label: 'Emails Sent',    value: loading ? '—' : sentCount,    sub: 'Sent + opened + replied', accent: '#22d3ee', icon: <Send size={25} />,     trend: '+6 this week',  up: true  },
          { label: 'Replied',        value: loading ? '—' : repliedCount, sub: 'Positive responses',      accent: '#34d399', icon: <Check size={25} />,    trend: '+2 vs last wk', up: true  },
          { label: 'Drafts Ready',   value: loading ? '—' : draftCount,   sub: 'Awaiting send',           accent: '#fbbf24', icon: <FileText size={25} />, trend: 'Action needed', up: false },
          { label: 'Not Contacted',  value: loading ? '—' : pendingCount, sub: 'No email sent yet',       accent: '#818cf8', icon: <Inbox size={25} />,    trend: 'Outreach due',  up: false },
        ].map((s, i) => (
          <div key={s.label} className="glass relative overflow-hidden"
            style={{ padding: '28px', animationDelay: `${i * 60}ms`, borderLeft: `3px solid ${s.accent}` }}>
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full pointer-events-none"
              style={{ background: s.accent, opacity: 0.08, filter: 'blur(28px)' }} />
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                  {s.label}
                </p>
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

      {/* ═══════════════════════════════════════════════════
          EMAIL ENGINE SECTION CARD
      ═══════════════════════════════════════════════════ */}
      <div className="glass flex flex-col flex-1 min-h-0 overflow-hidden"
        style={{ padding: 0, borderLeft: '3px solid #22d3ee' }}>

        {/* Section header + tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-8 py-6"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(34,211,238,0.14)', color: '#22d3ee' }}>
              <Mail size={25} />
            </div>
            <div>
              <h3 className="text-[16px] font-black" style={{ color: 'var(--foreground)' }}>Email Engine</h3>
              <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>
                AI-generated follow-up emails personalised per lead · GPT-4o Mini powered
              </p>
            </div>
          </div>

          {/* Tab buttons */}
          <div className="flex items-center gap-1 p-1 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-all"
                style={{
                  background: tab === t.id ? '#22d3ee'                         : 'transparent',
                  color:      tab === t.id ? '#0c0f1a'                         : 'var(--muted)',
                  boxShadow:  tab === t.id ? '0 2px 8px rgba(34,211,238,0.30)' : 'none',
                }}>
                {t.icon}{t.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── COMPOSE TAB ── */}
        {tab === 'compose' && (
          <div className="flex gap-5 flex-1 min-h-0 p-6">

            {/* Lead list */}
            <div className="w-72 shrink-0 flex flex-col gap-3 min-h-0">
              {/* Search */}
              <div className="relative shrink-0">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search leads..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl text-[13px] outline-none"
                  style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--foreground)' }}
                />
              </div>

              {/* Status filter pills */}
              <div className="flex flex-wrap gap-1.5 shrink-0">
                {STATUS_FILTERS.map(f => (
                  <button
                    key={f.value}
                    onClick={() => setStatus(f.value)}
                    className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all"
                    style={{
                      background: statusFilter === f.value ? '#22d3ee'    : 'var(--muted-bg)',
                      color:      statusFilter === f.value ? '#0c0f1a'    : 'var(--muted)',
                      border:     statusFilter === f.value ? '1px solid #22d3ee' : '1px solid var(--card-border)',
                    }}>
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Lead list */}
              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                {loading ? (
                  <div className="flex items-center justify-center py-12 gap-2" style={{ color: 'var(--muted)' }}>
                    <Loader2 size={16} className="animate-spin" style={{ color: '#22d3ee' }} />
                    <span className="text-[12px]">Loading…</span>
                  </div>
                ) : filteredLeads.length === 0 ? (
                  <p className="text-[12px] text-center py-8" style={{ color: 'var(--muted)' }}>No leads match filter</p>
                ) : (
                  filteredLeads.map(lead => {
                    const cfg        = EMAIL_STATUS_CONFIG[lead.emailStatus]
                    const isSelected = selected?.id === lead.id
                    return (
                      <button
                        key={lead.id}
                        onClick={() => setSelected(leads.find(l => l.id === lead.id) ?? null)}
                        className={cn('w-full text-left px-3 py-3 rounded-xl transition-all flex items-start gap-2.5 hover:opacity-90')}
                        style={{
                          background: isSelected ? 'rgba(34,211,238,0.10)' : 'var(--muted-bg)',
                          border: `1px solid ${isSelected ? '#22d3ee' : 'transparent'}`,
                        }}>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0"
                          style={{ background: 'rgba(34,211,238,0.12)', color: '#22d3ee' }}>
                          {lead.companyName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-semibold truncate" style={{ color: 'var(--foreground)' }}>{lead.companyName}</p>
                          <p className="text-[11px] truncate" style={{ color: 'var(--muted)' }}>{lead.contactPerson}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <span style={{ color: cfg.color }}>{cfg.icon}</span>
                            <span className="text-[10px] font-medium" style={{ color: cfg.color }}>{cfg.label}</span>
                          </div>
                        </div>
                        {isSelected && <ChevronRight size={15} style={{ color: '#22d3ee', flexShrink: 0, marginTop: 4 }} />}
                      </button>
                    )
                  })
                )}
              </div>
            </div>

            {/* Editor panel */}
            <div className="flex-1 rounded-2xl flex flex-col min-h-0 min-w-0"
              style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <EmailEditor
                lead={selected}
                onSend={handleSend}
                onSaveDraft={handleSaveDraft}
              />
            </div>
          </div>
        )}

        {/* ── TEMPLATES TAB ── */}
        {tab === 'templates' && (
          <div className="flex gap-5 flex-1 min-h-0 p-6">
            {/* Template grid */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 content-start overflow-y-auto">
              {loading ? (
                <div className="col-span-3 flex items-center justify-center py-16 gap-2" style={{ color: 'var(--muted)' }}>
                  <Loader2 size={16} className="animate-spin" style={{ color: '#22d3ee' }} />
                  <span className="text-[13px]">Loading templates…</span>
                </div>
              ) : (
                templates.map(tpl => (
                  <div
                    key={tpl.id}
                    onClick={() => setPreview(tpl)}
                    className={cn('glass-sm p-4 flex flex-col gap-3 cursor-pointer transition-all hover:scale-[1.01]')}
                    style={{ outline: previewTpl?.id === tpl.id ? '2px solid #22d3ee' : 'none' }}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: `var(--${TEMPLATE_TYPE_COLORS[tpl.type]}-light)`, color: `var(--${TEMPLATE_TYPE_COLORS[tpl.type]})` }}>
                        <Mail size={25} />
                      </div>
                      <Badge variant={TEMPLATE_TYPE_COLORS[tpl.type] as 'accent' | 'warning' | 'success' | 'muted' | 'danger'} size="sm">
                        {tpl.type.charAt(0).toUpperCase() + tpl.type.slice(1)}
                      </Badge>
                    </div>
                    <div>
                      <p className="font-semibold text-[13px]" style={{ color: 'var(--foreground)' }}>{tpl.name}</p>
                      <p className="text-[12px] mt-1 truncate" style={{ color: 'var(--muted)' }}>{tpl.subject}</p>
                    </div>
                    <div className="text-[12px] leading-relaxed line-clamp-2" style={{ color: 'var(--muted)' }}>
                      {tpl.body.replace(/\n/g, ' ').slice(0, 100)}...
                    </div>
                    <Button variant="outline" size="sm" className="mt-auto"
                      onClick={e => { e.stopPropagation(); setPreview(tpl); setTab('compose') }}>
                      Use Template
                    </Button>
                  </div>
                ))
              )}
            </div>

            {/* Preview panel */}
            {previewTpl && (
              <div className="w-80 shrink-0 rounded-2xl p-6 flex flex-col gap-4 overflow-y-auto animate-slide-in"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex items-center justify-between">
                  <p className="font-black text-[14px]" style={{ color: 'var(--foreground)' }}>{previewTpl.name}</p>
                  <Badge variant={TEMPLATE_TYPE_COLORS[previewTpl.type] as 'accent'} size="sm">
                    {previewTpl.type}
                  </Badge>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--muted)' }}>Subject</p>
                  <p className="text-[13px]" style={{ color: 'var(--foreground)' }}>{previewTpl.subject}</p>
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--muted)' }}>Body Preview</p>
                  <pre className="text-[12px] leading-relaxed whitespace-pre-wrap font-sans"
                    style={{ color: 'var(--foreground)' }}>{previewTpl.body}</pre>
                </div>
                <div className="pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                  <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    <span className="font-bold" style={{ color: '#22d3ee' }}>Placeholders: </span>
                    {'{{'+'name'+'}}'}, {'{{'+'company'+'}}'}, {'{{'+'industry'+'}}'}
                  </p>
                </div>
                <Button variant="primary" size="sm" icon={<Sparkles size={25} />}
                  onClick={() => setTab('compose')}>
                  Use &amp; Compose
                </Button>
              </div>
            )}
          </div>
        )}

        {/* ── HISTORY TAB ── */}
        {tab === 'history' && (
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-16 gap-2" style={{ color: 'var(--muted)' }}>
                <Loader2 size={16} className="animate-spin" style={{ color: '#22d3ee' }} />
                <span className="text-[13px]">Loading history…</span>
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-16 text-[13px]" style={{ color: 'var(--muted)' }}>
                No emails sent yet.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}>
                    {['Company', 'Contact', 'Subject', 'Status', 'Sent At'].map(h => (
                      <th key={h} className="text-left px-8 py-4 text-[11px] font-bold uppercase tracking-widest whitespace-nowrap"
                        style={{ color: 'var(--muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {history.map((entry, i) => {
                    const cfg = EMAIL_STATUS_CONFIG[entry.status]
                    return (
                      <tr key={entry.id}
                        style={{ borderBottom: i < history.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(34,211,238,0.03)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold shrink-0"
                              style={{ background: 'rgba(34,211,238,0.12)', color: '#22d3ee' }}>
                              {entry.companyName.slice(0, 2).toUpperCase()}
                            </div>
                            <span className="font-semibold text-[13px] whitespace-nowrap" style={{ color: 'var(--foreground)' }}>
                              {entry.companyName}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-4 text-[12px] whitespace-nowrap" style={{ color: 'var(--muted)' }}>{entry.contactPerson}</td>
                        <td className="px-8 py-4 text-[12px] max-w-xs">
                          <p className="truncate" style={{ color: 'var(--foreground)' }}>{entry.subject}</p>
                        </td>
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-1.5 text-[12px] font-semibold whitespace-nowrap"
                            style={{ color: cfg.color }}>
                            {cfg.icon}{cfg.label}
                          </div>
                        </td>
                        <td className="px-8 py-4 text-[12px] whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                          {new Date(entry.sentAt).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
