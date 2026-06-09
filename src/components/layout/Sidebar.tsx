'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, FileText, Briefcase, Users, KanbanSquare,
  Mail, BarChart3, Bell, Shield, X, Sparkles, LogOut, ChevronRight,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { UserRole } from '@/types'
import { cn } from '@/lib/utils'

/* ─── section config ─── */
type Section = 'default' | 'hr' | 'sales' | 'general' | 'admin'

const SECTION_META: Record<Section, { label: string; color: string; activeBg: string; glow: string }> = {
  default: { label: '',        color: '#818cf8', activeBg: 'rgba(99,102,241,0.12)',  glow: 'rgba(99,102,241,0.45)'  },
  hr:      { label: 'HR',      color: '#60a5fa', activeBg: 'rgba(59,130,246,0.12)',  glow: 'rgba(59,130,246,0.45)'  },
  sales:   { label: 'Sales',   color: '#34d399', activeBg: 'rgba(16,185,129,0.12)',  glow: 'rgba(16,185,129,0.45)'  },
  general: { label: 'General', color: '#a78bfa', activeBg: 'rgba(139,92,246,0.12)',  glow: 'rgba(139,92,246,0.45)'  },
  admin:   { label: 'Admin',   color: '#fbbf24', activeBg: 'rgba(245,158,11,0.12)',  glow: 'rgba(245,158,11,0.45)'  },
}

/* ─── nav items ─── */
interface NavItem { label: string; href: string; icon: React.ElementType; roles: UserRole[]; section?: Section }

const NAV: NavItem[] = [
  { label: 'Dashboard',     href: '/dashboard',    icon: LayoutDashboard, roles: ['hr_operator','sales_operator','admin'] },
  { label: 'CV Screening',  href: '/hr/screening', icon: FileText,        roles: ['hr_operator','admin'],                  section: 'hr'      },
  { label: 'Job Manager',   href: '/hr/jobs',       icon: Briefcase,       roles: ['hr_operator','admin']                                     },
  { label: 'Candidates',    href: '/hr/candidates', icon: Users,           roles: ['hr_operator','admin']                                     },
  { label: 'Lead Pipeline', href: '/sales/kanban',  icon: KanbanSquare,    roles: ['sales_operator','admin'],               section: 'sales'   },
  { label: 'Email Engine',  href: '/sales/email',   icon: Mail,            roles: ['sales_operator','admin']                                  },
  { label: 'Analytics',     href: '/analytics',     icon: BarChart3,       roles: ['hr_operator','sales_operator','admin'], section: 'general' },
  { label: 'Notifications', href: '/notifications', icon: Bell,            roles: ['hr_operator','sales_operator','admin']                    },
  { label: 'Audit Trail',   href: '/admin/audit',   icon: Shield,          roles: ['admin'],                                section: 'admin'   },
]

/* ─── role config ─── */
const ROLE_META: Record<UserRole, { label: string; color: string; bg: string }> = {
  admin:          { label: 'Administrator',  color: '#a78bfa', bg: 'rgba(167,139,250,0.10)' },
  hr_operator:    { label: 'HR Operator',    color: '#60a5fa', bg: 'rgba(96,165,250,0.10)'  },
  sales_operator: { label: 'Sales Operator', color: '#34d399', bg: 'rgba(52,211,153,0.10)'  },
}

function getInitials(name: string) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

/* ─── component ─── */
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()
  const { user } = useApp()
  const visible  = NAV.filter(i => i.roles.includes(user.role))
  const roleMeta = ROLE_META[user.role]
  let curSection: Section = 'default'

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden"
          style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)' }}
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 h-full z-50 w-[268px] flex flex-col select-none overflow-hidden',
          'transition-transform duration-300 ease-out',
          'lg:translate-x-0 lg:static lg:z-auto lg:h-full lg:rounded-2xl',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        style={{
          background: 'linear-gradient(175deg, #0d1225 0%, #080d1a 60%, #060910 100%)',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 0 0 1px rgba(0,0,0,0.5), 4px 0 40px rgba(0,0,0,0.5)',
        }}
      >

        {/* ── Ambient layers ── */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)' }} />
          <div className="absolute -bottom-20 -right-10 w-56 h-56 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.10) 0%, transparent 70%)' }} />
        </div>

        {/* ══ BRAND HEADER ══ */}
        <div className="relative z-10 px-6 pt-7 pb-6">

          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3.5">

              {/* Logo mark */}
              <div className="relative shrink-0">
                <div
                  className="w-[44px] h-[44px] rounded-[14px] flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 60%, #9333ea 100%)',
                    boxShadow: '0 0 0 1px rgba(139,92,246,0.6), 0 8px 28px rgba(99,102,241,0.55), inset 0 1px 0 rgba(255,255,255,0.2)',
                  }}>
                  <Sparkles size={25} color="white" strokeWidth={2.2} />
                </div>
                <div className="absolute -inset-1 rounded-[18px] pointer-events-none"
                  style={{
                    background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)',
                    filter: 'blur(6px)',
                  }} />
              </div>

              {/* Brand text */}
              <div>
                <p
                  className="text-[16px] font-black tracking-tight leading-none"
                  style={{
                    background: 'linear-gradient(135deg, #e0e7ff 0%, #c4b5fd 55%, #a78bfa 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}>
                  AI Workspace
                </p>
                <p className="text-[9px] mt-[5px] font-semibold tracking-[0.2em] uppercase"
                  style={{ color: 'rgba(148,163,184,0.38)' }}>
                  Recruit · Sales · Intel
                </p>
              </div>
            </div>

            <button onClick={onClose}
              className="lg:hidden w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:opacity-70"
              style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.45)' }}>
              <X size={25} />
            </button>
          </div>

          {/* Role badge */}
          <div
            className="flex items-center gap-3 px-5 py-3.5 rounded-xl"
            style={{
              background: `linear-gradient(135deg, ${roleMeta.bg}, rgba(0,0,0,0))`,
              border: `1px solid ${roleMeta.color}22`,
              boxShadow: `inset 0 1px 0 ${roleMeta.color}12`,
            }}>
            <div className="relative shrink-0 flex items-center justify-center">
              <span className="w-2 h-2 rounded-full block" style={{ background: roleMeta.color, boxShadow: `0 0 6px ${roleMeta.color}` }} />
              <span className="absolute w-2 h-2 rounded-full animate-ping"
                style={{ background: roleMeta.color, opacity: 0.35, animationDuration: '2.2s' }} />
            </div>
            <p className="text-[12px] font-bold flex-1 leading-none" style={{ color: roleMeta.color }}>
              {roleMeta.label}
            </p>
            <span className="text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg"
              style={{ background: `${roleMeta.color}15`, color: `${roleMeta.color}85` }}>
              Live
            </span>
          </div>
        </div>

        {/* Hairline */}
        <div className="relative z-10 mx-6 mb-3">
          <div className="h-px" style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.07) 30%, rgba(255,255,255,0.07) 70%, transparent 100%)',
          }} />
        </div>

        {/* ══ NAVIGATION ══ */}
        <nav className="relative z-10 flex-1 overflow-y-auto px-5 py-4" style={{ scrollbarWidth: 'none' }}>
          {visible.map((item, idx) => {
            const isNewSection = !!item.section && item.section !== curSection
            if (item.section) curSection = item.section
            const theme = SECTION_META[curSection]
            const isActive = pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href))
            const Icon = item.icon

            return (
              <div key={item.href}>

                {/* Section label */}
                {isNewSection && item.section && (
                  <div className={cn('flex items-center gap-2 px-3', idx > 0 ? 'mt-7 mb-3' : 'mt-2 mb-3')}>
                    <span className="text-[9px] font-black uppercase tracking-[0.22em] shrink-0"
                      style={{ color: theme.color }}>
                      {SECTION_META[item.section].label}
                    </span>
                    <div className="flex-1 h-px rounded-full"
                      style={{ background: `linear-gradient(90deg, ${theme.color}45 0%, ${theme.color}10 60%, transparent 100%)` }} />
                  </div>
                )}

                {/* Nav link */}
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="group relative flex items-center gap-3 rounded-[12px] mb-1.5 transition-all duration-200 overflow-hidden"
                  style={{
                    paddingTop: '12px',
                    paddingRight: '12px',
                    paddingBottom: '12px',
                    ...(isActive ? {
                      background: theme.activeBg,
                      borderLeft: `3px solid ${theme.color}`,
                      paddingLeft: '11px',
                      boxShadow: `inset 0 0 24px ${theme.color}08`,
                    } : {
                      borderLeft: '3px solid transparent',
                      paddingLeft: '14px',
                    }),
                  }}>

                  {/* Hover layer */}
                  {!isActive && (
                    <span className="absolute inset-0 rounded-[12px] opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                      style={{ background: 'rgba(255,255,255,0.035)' }} />
                  )}

                  {/* Icon */}
                  <span
                    className="relative shrink-0 w-[36px] h-[36px] rounded-[10px] flex items-center justify-center transition-all duration-200"
                    style={isActive ? {
                      background: `${theme.color}22`,
                      boxShadow: `0 0 14px ${theme.glow}`,
                    } : {
                      background: 'rgba(255,255,255,0.05)',
                    }}>
                    <Icon
                      size={25}
                      style={{
                        color: isActive ? theme.color : 'rgba(148,163,184,0.5)',
                        transition: 'color 0.2s',
                      }} />
                  </span>

                  {/* Label */}
                  <span
                    className="flex-1 text-[13.5px] font-semibold truncate"
                    style={{
                      color: isActive ? '#f1f5f9' : 'rgba(148,163,184,0.6)',
                      transition: 'color 0.2s',
                    }}>
                    {item.label}
                  </span>

                  {/* Active chevron */}
                  {isActive && (
                    <ChevronRight size={25} style={{ color: `${theme.color}70`, flexShrink: 0 }} />
                  )}
                </Link>
              </div>
            )
          })}
        </nav>

        {/* Hairline */}
        <div className="relative z-10 mx-6 mt-2">
          <div className="h-px" style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.07) 30%, rgba(255,255,255,0.07) 70%, transparent 100%)',
          }} />
        </div>

        {/* ══ USER CARD ══ */}
        <div className="relative z-10 p-5">
          <div
            className="group flex items-center gap-3 px-5 py-3.5 rounded-[14px] cursor-pointer transition-all duration-200"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLDivElement
              el.style.background = 'rgba(255,255,255,0.07)'
              el.style.borderColor = 'rgba(255,255,255,0.13)'
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLDivElement
              el.style.background = 'rgba(255,255,255,0.04)'
              el.style.borderColor = 'rgba(255,255,255,0.08)'
            }}>

            {/* Avatar */}
            <div className="relative shrink-0">
              <div
                className="w-10 h-10 rounded-[11px] flex items-center justify-center text-[13px] font-black"
                style={{
                  background: `linear-gradient(135deg, ${roleMeta.color}28 0%, ${roleMeta.color}14 100%)`,
                  color: roleMeta.color,
                  border: `1.5px solid ${roleMeta.color}40`,
                  boxShadow: `0 0 14px ${roleMeta.color}20`,
                }}>
                {getInitials(user.name)}
              </div>
              <span
                className="absolute -bottom-0.5 -right-0.5 w-[11px] h-[11px] rounded-full border-[2px]"
                style={{ background: '#22c55e', borderColor: '#080d1a', boxShadow: '0 0 6px rgba(34,197,94,0.7)' }}
              />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold leading-none text-white truncate">{user.name}</p>
              <p className="text-[10.5px] mt-[4px] truncate" style={{ color: 'rgba(148,163,184,0.45)' }}>
                {user.email}
              </p>
            </div>

            {/* Logout */}
            <button
              className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
              style={{ background: 'rgba(239,68,68,0.12)', color: '#f87171' }}
              title="Sign out">
              <LogOut size={25} />
            </button>
          </div>
        </div>

      </aside>
    </>
  )
}
