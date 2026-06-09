'use client'

import { useState, useEffect } from 'react'
import {
  Sparkles, Send, Save, Trash2, ChevronDown,
  User, Building2, RotateCcw, Copy, Check,
} from 'lucide-react'
import { Lead, EmailTemplate } from '@/types'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EMAIL_TEMPLATES } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const TEMPLATE_TYPE_LABELS: Record<string, string> = {
  intro:    'Introduction',
  followup: 'Follow-up',
  proposal: 'Proposal',
  meeting:  'Meeting Request',
  thankyou: 'Thank You',
}

function personalize(text: string, lead: Lead) {
  return text
    .replace(/\{\{name\}\}/g, lead.contactPerson.split(' ')[0])
    .replace(/\{\{company\}\}/g, lead.companyName)
    .replace(/\{\{industry\}\}/g, lead.industry)
}

const AI_ADDITIONS: Record<string, string> = {
  intro:    'We specifically identified {company} as a strong fit because of your growth trajectory in the {industry} sector — our platform has helped similar companies reduce admin overhead by 40+ hours per week.',
  followup: 'I wanted to check in since it has been a few days. Given {company}\'s position in {industry}, I believe now is a great time to explore how we can support your team\'s goals.',
  proposal: 'The attached proposal has been tailored specifically to {company}\'s scale and the unique challenges faced in {industry}. I\'m confident the ROI will be visible within the first 30 days.',
  meeting:  'A quick 15-minute walkthrough would give you a clear picture of exactly how the platform works for teams like yours in {industry}. No technical knowledge required on your end.',
  thankyou: 'It was genuinely exciting to hear about {company}\'s plans for the next quarter. Based on our conversation, I\'ve made a note of your priorities and will tailor our next steps accordingly.',
}

function generateDraft(template: EmailTemplate, lead: Lead) {
  const aiAdd = (AI_ADDITIONS[template.type] ?? '')
    .replace(/{company}/g, lead.companyName)
    .replace(/{industry}/g, lead.industry)

  const body = personalize(template.body, lead)
    + (aiAdd ? `\n\n${aiAdd}` : '')
    + `\n\nBest regards,\n${lead.assignedRep}\nAI Workspace — Sales Division`

  return {
    subject: personalize(template.subject, lead),
    body,
  }
}

interface Props {
  lead: Lead | null
  onSend: (lead: Lead, subject: string, body: string) => void
  onSaveDraft: (lead: Lead, subject: string, body: string) => void
}

export function EmailEditor({ lead, onSend, onSaveDraft }: Props) {
  const [subject,        setSubject]        = useState('')
  const [body,           setBody]           = useState('')
  const [selectedTpl,    setSelectedTpl]    = useState<EmailTemplate>(EMAIL_TEMPLATES[0])
  const [tplOpen,        setTplOpen]        = useState(false)
  const [generating,     setGenerating]     = useState(false)
  const [generated,      setGenerated]      = useState(false)
  const [copied,         setCopied]         = useState(false)
  const [sendSuccess,    setSendSuccess]    = useState(false)

  // Reset when lead changes
  useEffect(() => {
    setSubject('')
    setBody('')
    setGenerated(false)
    setSendSuccess(false)
  }, [lead?.id])

  const handleGenerate = async () => {
    if (!lead) return
    setGenerating(true)
    setGenerated(false)
    await new Promise(r => setTimeout(r, 1600))
    const draft = generateDraft(selectedTpl, lead)
    setSubject(draft.subject)
    setBody(draft.body)
    setGenerating(false)
    setGenerated(true)
  }

  const handleSend = () => {
    if (!lead || !subject || !body) return
    onSend(lead, subject, body)
    setSendSuccess(true)
    setTimeout(() => setSendSuccess(false), 3000)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleReset = () => { setSubject(''); setBody(''); setGenerated(false) }

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0

  if (!lead) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
          <Send size={28} />
        </div>
        <p className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>Select a lead to compose</p>
        <p className="text-xs text-center max-w-xs" style={{ color: 'var(--muted)' }}>
          Choose a lead from the list on the left to generate a personalised AI email draft.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full gap-4">

      {/* To + Template row */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* To field */}
        <div className="flex-1 flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm"
          style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)' }}>
          <span className="font-semibold text-xs shrink-0" style={{ color: 'var(--muted)' }}>TO</span>
          <div className="flex items-center gap-2 min-w-0">
            <User size={13} style={{ color: 'var(--muted)', flexShrink: 0 }} />
            <span className="font-medium truncate" style={{ color: 'var(--foreground)' }}>{lead.contactPerson}</span>
            <span style={{ color: 'var(--muted)' }}>·</span>
            <Building2 size={13} style={{ color: 'var(--muted)', flexShrink: 0 }} />
            <span className="truncate text-xs" style={{ color: 'var(--muted)' }}>{lead.companyName}</span>
          </div>
        </div>

        {/* Template selector */}
        <div className="relative sm:w-52">
          <button
            onClick={() => setTplOpen(v => !v)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm"
            style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--foreground)' }}
          >
            <span className="truncate text-xs font-medium">{selectedTpl.name}</span>
            <ChevronDown size={13} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </button>
          {tplOpen && (
            <div className="absolute right-0 top-full mt-1 glass-sm z-20 w-56 py-1 animate-fade-in">
              {EMAIL_TEMPLATES.map(t => (
                <button
                  key={t.id}
                  onClick={() => { setSelectedTpl(t); setTplOpen(false) }}
                  className="w-full text-left px-4 py-2.5 text-xs hover:opacity-70 transition-opacity"
                  style={{ color: t.id === selectedTpl.id ? 'var(--accent)' : 'var(--foreground)' }}
                >
                  <span className="font-medium block">{t.name}</span>
                  <span style={{ color: 'var(--muted)' }}>{TEMPLATE_TYPE_LABELS[t.type]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Subject */}
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl"
        style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)' }}>
        <span className="text-xs font-semibold shrink-0" style={{ color: 'var(--muted)' }}>SUBJECT</span>
        <input
          value={subject}
          onChange={e => setSubject(e.target.value)}
          placeholder="Email subject line..."
          className="flex-1 bg-transparent outline-none text-sm"
          style={{ color: 'var(--foreground)' }}
        />
      </div>

      {/* Body */}
      <div className="flex-1 relative min-h-0">
        <textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder={generating ? '' : 'Click "Generate AI Draft" to auto-fill, or type your email here...'}
          className="w-full h-full min-h-52 resize-none rounded-xl px-4 py-3.5 text-sm outline-none leading-relaxed"
          style={{
            background: 'var(--muted-bg)',
            border: `1px solid ${generated ? 'var(--accent)' : 'var(--card-border)'}`,
            color: 'var(--foreground)',
            transition: 'border-color 0.3s ease',
          }}
        />
        {generating && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl"
            style={{ background: 'var(--muted-bg)' }}>
            <div className="flex items-center gap-2.5">
              <Sparkles size={18} className="animate-pulse" style={{ color: 'var(--accent)' }} />
              <p className="text-sm font-medium" style={{ color: 'var(--accent)' }}>GPT-4o Mini generating draft...</p>
            </div>
            <div className="flex gap-1">
              {[0, 1, 2].map(i => (
                <span key={i} className="w-1.5 h-1.5 rounded-full animate-bounce"
                  style={{ background: 'var(--accent)', animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
          </div>
        )}
        {/* Word count */}
        {body && !generating && (
          <div className="absolute bottom-3 right-3 text-[10px]" style={{ color: 'var(--muted)' }}>
            {wordCount} words
          </div>
        )}
      </div>

      {/* Send success banner */}
      {sendSuccess && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl animate-fade-in"
          style={{ background: 'var(--success-light)', border: '1px solid var(--success)' }}>
          <Check size={15} style={{ color: 'var(--success)' }} />
          <p className="text-sm font-medium" style={{ color: 'var(--success)' }}>
            Email sent to {lead.contactPerson} · Status updated to <strong>Sent</strong>
          </p>
        </div>
      )}

      {/* Action bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            loading={generating}
            icon={<Sparkles size={14} />}
            onClick={handleGenerate}
          >
            {generating ? 'Generating...' : 'Generate AI Draft'}
          </Button>
          {generated && (
            <Badge variant="accent" size="sm">AI Personalised</Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handleReset} title="Reset">
            <RotateCcw size={14} />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleCopy} title="Copy to clipboard">
            {copied ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Save size={14} />}
            onClick={() => onSaveDraft(lead, subject, body)}
            disabled={!subject && !body}
          >
            Save Draft
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Send size={14} />}
            onClick={handleSend}
            disabled={!subject || !body}
          >
            Send
          </Button>
        </div>
      </div>
    </div>
  )
}
