'use client'

import { useState, useMemo } from 'react'
import {
  Bell, FileText, TrendingUp, Mail, Users,
  AlertTriangle, Check, CheckCheck, Trash2,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { MOCK_NOTIFICATIONS } from '@/lib/mock-data'
import { Notification, NotificationType, UserRole } from '@/types'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'

/* ─── type config ─── */
const TYPE_CONFIG: Record<NotificationType, {
  icon: React.ReactNode; color: string; bg: string; label: string
}> = {
  cv_scored:          { icon: <FileText size={25} />,      color: '#818cf8', bg: 'rgba(129,140,248,0.12)', label: 'CV Scored'    },
  lead_stage_changed: { icon: <TrendingUp size={25} />,    color: '#60a5fa', bg: 'rgba(96,165,250,0.12)',  label: 'Lead Update'  },
  email_sent:         { icon: <Mail size={25} />,          color: '#34d399', bg: 'rgba(52,211,153,0.12)',  label: 'Email Sent'   },
  team_action:        { icon: <Users size={25} />,         color: '#fbbf24', bg: 'rgba(251,191,36,0.12)',  label: 'Team Action'  },
  system_warning:     { icon: <AlertTriangle size={25} />, color: '#f87171', bg: 'rgba(248,113,113,0.12)', label: 'System Alert' },
}

type FilterTab = 'all' | 'unread' | 'hr' | 'sales' | 'system'

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all',    label: 'All'    },
  { id: 'unread', label: 'Unread' },
  { id: 'hr',     label: 'HR'     },
  { id: 'sales',  label: 'Sales'  },
  { id: 'system', label: 'System' },
]

function typeToTab(type: NotificationType): FilterTab {
  if (type === 'cv_scored')                              return 'hr'
  if (['lead_stage_changed', 'email_sent'].includes(type)) return 'sales'
  if (type === 'system_warning')                         return 'system'
  return 'all'
}

function roleCanSee(n: Notification, role: UserRole): boolean {
  if (role === 'admin') return true
  if (n.targetRole === 'all') return true
  return n.targetRole === role
}

function timeAgo(ts: string): string {
  const diff  = Date.now() - new Date(ts).getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days  = Math.floor(diff / 86400000)
  if (mins  < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

const ACCENT = '#f97316'

export default function NotificationsPage() {
  const { user, notificationCount, setNotificationCount } = useApp()
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS)
  const [activeTab, setActiveTab]         = useState<FilterTab>('all')

  const visible = useMemo(
    () => notifications.filter(n => roleCanSee(n, user.role)),
    [notifications, user.role]
  )

  const displayed = useMemo(() => {
    if (activeTab === 'unread') return visible.filter(n => !n.isRead)
    if (activeTab === 'hr')     return visible.filter(n => ['cv_scored', 'team_action'].includes(n.type))
    if (activeTab === 'sales')  return visible.filter(n => ['lead_stage_changed', 'email_sent', 'team_action'].includes(n.type))
    if (activeTab === 'system') return visible.filter(n => n.type === 'system_warning')
    return visible
  }, [visible, activeTab])

  const unreadCount = visible.filter(n => !n.isRead).length

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    setNotificationCount(Math.max(0, notificationCount - 1))
  }

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => roleCanSee(n, user.role) ? { ...n, isRead: true } : n))
    setNotificationCount(0)
  }

  const deleteNotification = (id: string) => {
    const n = notifications.find(n => n.id === id)
    setNotifications(prev => prev.filter(n => n.id !== id))
    if (n && !n.isRead) setNotificationCount(Math.max(0, notificationCount - 1))
  }

  /* tab counts */
  const tabCount = (tab: FilterTab) => {
    if (tab === 'unread') return unreadCount
    if (tab === 'all')    return visible.length
    return visible.filter(n => {
      const mapped = typeToTab(n.type)
      if (tab === 'hr')    return ['hr',  'all'].includes(mapped)
      if (tab === 'sales') return ['sales','all'].includes(mapped)
      return mapped === tab
    }).length
  }

  return (
    <div className="space-y-6">

      {/* ── Banner ── */}
      <PageHeader
        title="Notifications"
        subtitle="Role-filtered alerts for HR, Sales, and system events"
        icon={<Bell size={25} />}
        accent={ACCENT}
        gradient="linear-gradient(135deg, #1c0a00 0%, #431407 40%, #7c2d12 70%, #c2410c 100%)"
        stats={[
          { label: 'Total',  value: visible.length },
          { label: 'Unread', value: unreadCount    },
        ]}
        action={unreadCount > 0 ? (
          <button onClick={markAllRead}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-bold transition-opacity hover:opacity-85"
            style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.30)', color: 'white' }}>
            <CheckCheck size={25} /> Mark all read
          </button>
        ) : undefined}
      />

      {/* ── 2-column layout ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">

        {/* ══ LEFT — feed ══════════════════════════════════ */}
        <div className="xl:col-span-2 space-y-4">

          {/* Tabs */}
          <div className="flex gap-2 flex-wrap">
            {TABS.map(tab => {
              const count  = tabCount(tab.id)
              const active = activeTab === tab.id
              return (
                <button key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all"
                  style={{
                    background: active ? `${ACCENT}15` : 'var(--muted-bg)',
                    color:      active ? ACCENT        : 'var(--muted)',
                    border:     active ? `1px solid ${ACCENT}35` : '1px solid var(--card-border)',
                  }}>
                  {tab.label}
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-lg"
                    style={{
                      background: active ? `${ACCENT}22` : 'rgba(255,255,255,0.06)',
                      color:      active ? ACCENT         : 'var(--muted)',
                    }}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Notification cards */}
          {displayed.length === 0 ? (
            <div className="glass flex flex-col items-center gap-4 py-20 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: 'var(--muted-bg)', color: 'var(--muted)' }}>
                <Bell size={25} />
              </div>
              <div>
                <p className="text-[15px] font-bold" style={{ color: 'var(--foreground)' }}>All caught up!</p>
                <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>No notifications in this category.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {displayed.map(n => {
                const cfg = TYPE_CONFIG[n.type]
                return (
                  <div key={n.id}
                    onClick={() => !n.isRead && markRead(n.id)}
                    className={cn(
                      'group flex items-start gap-5 p-6 rounded-2xl transition-all duration-150',
                      !n.isRead ? 'cursor-pointer' : 'cursor-default'
                    )}
                    style={{
                      background:    n.isRead ? 'rgba(255,255,255,0.025)' : 'var(--card-bg)',
                      border:        `1px solid ${n.isRead ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.09)'}`,
                      borderLeft:    `3px solid ${n.isRead ? 'transparent' : cfg.color}`,
                      opacity:       n.isRead ? 0.6 : 1,
                      backdropFilter: n.isRead ? 'none' : 'blur(16px)',
                    }}
                    onMouseEnter={e => { if (!n.isRead) e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                    onMouseLeave={e => { if (!n.isRead) e.currentTarget.style.background = 'var(--card-bg)' }}>

                    {/* Type icon */}
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                      style={{
                        background: cfg.bg,
                        color:      cfg.color,
                        boxShadow:  n.isRead ? 'none' : `0 0 18px ${cfg.color}22`,
                      }}>
                      {cfg.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <p className="text-[15px] font-bold leading-snug truncate" style={{ color: 'var(--foreground)' }}>
                            {n.title}
                          </p>
                          {!n.isRead && (
                            <span className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse"
                              style={{ background: cfg.color, boxShadow: `0 0 6px ${cfg.color}` }} />
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[12px] font-medium whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                            {timeAgo(n.timestamp)}
                          </span>
                          <button
                            onClick={e => { e.stopPropagation(); deleteNotification(n.id) }}
                            className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                            style={{ background: 'rgba(239,68,68,0.10)', color: '#f87171' }}>
                            <Trash2 size={25} />
                          </button>
                        </div>
                      </div>

                      <p className="text-[13px] leading-relaxed mb-3" style={{ color: 'var(--muted)' }}>
                        {n.message}
                      </p>

                      <div className="flex items-center gap-2.5">
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
                          style={{ background: cfg.bg, color: cfg.color }}>
                          {cfg.label}
                        </span>
                        {!n.isRead
                          ? <span className="text-[11px] font-semibold" style={{ color: cfg.color }}>
                              Click to mark as read
                            </span>
                          : <span className="text-[11px] font-semibold flex items-center gap-1" style={{ color: '#34d399' }}>
                              <Check size={25} /> Read
                            </span>
                        }
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* ══ RIGHT — summary panel ═════════════════════════ */}
        <div className="space-y-4">

          {/* Unread / Total counts */}
          <div className="glass p-7">
            <p className="text-[15px] font-bold mb-1" style={{ color: 'var(--foreground)' }}>Overview</p>
            <p className="text-[12px] mb-5" style={{ color: 'var(--muted)' }}>Notification summary</p>

            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { label: 'Unread', value: unreadCount,    color: ACCENT,    bg: `${ACCENT}12` },
                { label: 'Total',  value: visible.length, color: '#818cf8', bg: 'rgba(129,140,248,0.10)' },
              ].map(s => (
                <div key={s.label} className="text-center py-4 rounded-2xl"
                  style={{ background: s.bg, border: `1px solid ${s.color}22` }}>
                  <p className="text-[2.2rem] font-black leading-none tabular-nums" style={{ color: s.color }}>
                    {s.value}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-widest mt-1.5" style={{ color: s.color, opacity: 0.7 }}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            {unreadCount > 0 && (
              <button onClick={markAllRead}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-[13px] font-bold transition-all hover:opacity-85"
                style={{ background: `${ACCENT}15`, color: ACCENT, border: `1px solid ${ACCENT}30` }}>
                <CheckCheck size={25} /> Mark all as read
              </button>
            )}
          </div>

          {/* Type breakdown */}
          <div className="glass p-7">
            <p className="text-[15px] font-bold mb-1" style={{ color: 'var(--foreground)' }}>By Category</p>
            <p className="text-[12px] mb-5" style={{ color: 'var(--muted)' }}>Distribution by type</p>

            <div className="space-y-4">
              {(Object.entries(TYPE_CONFIG) as [NotificationType, typeof TYPE_CONFIG[NotificationType]][]).map(([type, cfg]) => {
                const count = visible.filter(n => n.type === type).length
                if (!count) return null
                const pct = Math.round((count / visible.length) * 100)
                return (
                  <div key={type}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span style={{ color: cfg.color }}>{cfg.icon}</span>
                        <span className="text-[12.5px] font-semibold" style={{ color: 'var(--foreground)' }}>
                          {cfg.label}
                        </span>
                      </div>
                      <span className="text-[12px] font-bold tabular-nums" style={{ color: cfg.color }}>
                        {count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                      <div className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: cfg.color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Quick tip */}
          <div className="p-6 rounded-2xl"
            style={{ background: `${ACCENT}08`, border: `1px solid ${ACCENT}20` }}>
            <p className="text-[12px] font-bold mb-1" style={{ color: ACCENT }}>💡 Quick tip</p>
            <p className="text-[12px] leading-relaxed" style={{ color: 'var(--muted)' }}>
              Click any unread notification to mark it as read. Use the tabs to filter by category.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
