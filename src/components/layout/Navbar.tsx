'use client'

import { useTheme } from 'next-themes'
import { usePathname } from 'next/navigation'
import {
  Sun, Moon, Bell, Menu, LogOut,
  LayoutDashboard, FileText, Briefcase, Users, KanbanSquare,
  Mail, BarChart3, Shield,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { UserRole } from '@/types'
import { useState, useEffect } from 'react'
import { signOut } from 'next-auth/react'
import Link from 'next/link'

/* ─── page meta ─── */
const PAGE_META: Record<string, {
  title: string; subtitle: string; icon: React.ElementType; accent: string
}> = {
  '/dashboard':     { title: 'Dashboard',     subtitle: 'Workspace overview',         icon: LayoutDashboard, accent: '#6366f1' },
  '/hr/screening':  { title: 'CV Screening',  subtitle: 'AI candidate evaluation',    icon: FileText,        accent: '#60a5fa' },
  '/hr/jobs':       { title: 'Job Manager',   subtitle: 'Open positions & pipeline',  icon: Briefcase,       accent: '#60a5fa' },
  '/hr/candidates': { title: 'Candidates',    subtitle: 'All applicants',             icon: Users,           accent: '#60a5fa' },
  '/sales/kanban':  { title: 'Lead Pipeline', subtitle: 'Sales funnel & outreach',    icon: KanbanSquare,    accent: '#34d399' },
  '/sales/email':   { title: 'Email Engine',  subtitle: 'AI-powered outreach',        icon: Mail,            accent: '#34d399' },
  '/analytics':     { title: 'Analytics',     subtitle: 'Performance insights',       icon: BarChart3,       accent: '#a78bfa' },
  '/notifications': { title: 'Notifications', subtitle: 'Alerts & updates',           icon: Bell,            accent: '#a78bfa' },
  '/admin/audit':   { title: 'Audit Trail',   subtitle: 'System activity log',        icon: Shield,          accent: '#fbbf24' },
}

/* ─── role meta ─── */
const ROLE_META: Record<UserRole, { label: string; color: string }> = {
  admin:          { label: 'Administrator',  color: '#a78bfa' },
  hr_operator:    { label: 'HR Operator',    color: '#60a5fa' },
  sales_operator: { label: 'Sales Operator', color: '#34d399' },
}

interface NavbarProps { onMenuClick: () => void }

export function Navbar({ onMenuClick }: NavbarProps) {
  const { theme, setTheme } = useTheme()
  const { user, notificationCount } = useApp()
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const meta = PAGE_META[pathname] ?? {
    title: 'AI Workspace', subtitle: 'Recruitment & Sales Intelligence',
    icon: LayoutDashboard, accent: '#6366f1',
  }
  const PageIcon = meta.icon
  const accent   = meta.accent
  const roleMeta = ROLE_META[user.role]
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <header
      className="relative sticky top-0 z-30 flex items-center justify-between px-7 py-5"
      style={{
        background: 'var(--card-bg)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--card-border)',
        minHeight: '76px',
      }}>

      {/* Section ambient — subtle left color wash */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `linear-gradient(90deg, ${accent}0a 0%, transparent 45%)` }} />

      {/* Dynamic bottom accent bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] pointer-events-none"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${accent}55 20%, ${accent}cc 50%, ${accent}55 80%, transparent 100%)`,
        }} />

      {/* ── Left ── */}
      <div className="relative flex items-center gap-5">

        {/* Mobile menu */}
        <button
          onClick={onMenuClick}
          className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center transition-all"
          style={{
            background: 'var(--muted-bg)',
            border: '1px solid var(--card-border)',
            color: 'var(--muted)',
          }}
          onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.color = 'var(--foreground)')}
          onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.color = 'var(--muted)')}>
          <Menu size={25} />
        </button>

        {/* Page icon */}
        <div
          className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
          style={{
            background: `${accent}18`,
            border: `1px solid ${accent}35`,
            boxShadow: `0 0 20px ${accent}28, inset 0 1px 0 ${accent}25`,
          }}>
          <PageIcon size={25} style={{ color: accent }} />

        </div>

        {/* Page title + subtitle */}
        <div className="flex flex-col gap-[6px]">
          <h1 className="text-[19px] font-black leading-none tracking-tight" style={{ color: 'var(--foreground)' }}>
            {meta.title}
          </h1>
          <p className="text-[12.5px] leading-none hidden sm:block font-medium" style={{ color: 'var(--muted)' }}>
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* ── Right ── */}
      <div className="relative flex items-center gap-3">

        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
          style={{
            background: 'var(--muted-bg)',
            border: '1px solid var(--card-border)',
            color: 'var(--muted)',
          }}
          onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.color = 'var(--foreground)')}
          onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.color = 'var(--muted)')}>
          {mounted
            ? theme === 'dark' ? <Sun size={25} /> : <Moon size={25} />
            : <Moon size={25} />}
        </button>

        {/* Notification bell */}
        <Link
          href="/notifications"
          className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-all"
          style={{
            background: notificationCount > 0 ? 'rgba(239,68,68,0.08)' : 'var(--muted-bg)',
            border: notificationCount > 0 ? '1px solid rgba(239,68,68,0.28)' : '1px solid var(--card-border)',
            color: notificationCount > 0 ? '#f87171' : 'var(--muted)',
          }}>
          <Bell size={25} />
          {notificationCount > 0 && (
            <span
              className="absolute -top-[5px] -right-[5px] min-w-[18px] h-[18px] rounded-full text-[9px] font-black text-white flex items-center justify-center px-[4px]"
              style={{
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                boxShadow: '0 0 10px rgba(239,68,68,0.75), 0 0 0 2px var(--card-bg)',
              }}>
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </Link>

        {/* Divider */}
        <div className="w-px h-8 mx-1" style={{ background: 'var(--card-border)' }} />

        {/* User pill */}
        {/* Logout */}
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
          style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--muted)' }}
          title="Sign out"
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#f87171'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(248,113,113,0.30)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--muted)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--card-border)' }}>
          <LogOut size={18} />
        </button>

        {/* User info */}
        <div
          className="flex items-center gap-3 pl-2 pr-5 py-2.5 rounded-[14px] transition-all cursor-default"
          style={{
            background: 'var(--muted-bg)',
            border: '1px solid var(--card-border)',
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLDivElement
            el.style.borderColor = `${roleMeta.color}40`
            el.style.boxShadow   = `0 0 0 3px ${roleMeta.color}0a, 0 4px 16px rgba(0,0,0,0.12)`
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLDivElement
            el.style.borderColor = 'var(--card-border)'
            el.style.boxShadow   = 'none'
          }}>

          {/* Avatar */}
          <div
            className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[13px] font-black shrink-0"
            style={{
              background: `linear-gradient(135deg, ${roleMeta.color}30 0%, ${roleMeta.color}16 100%)`,
              color: roleMeta.color,
              border: `1.5px solid ${roleMeta.color}45`,
              boxShadow: `0 0 14px ${roleMeta.color}25`,
            }}>
            {initials}
          </div>

          {/* Name + role */}
          <div className="hidden lg:flex flex-col gap-[5px]">
            <p className="text-[13.5px] font-bold leading-none" style={{ color: 'var(--foreground)' }}>
              {user.name.split(' ')[0]}
            </p>
            <p className="text-[11.5px] leading-none font-semibold"
              style={{ color: roleMeta.color, opacity: 0.9 }}>
              {roleMeta.label}
            </p>
          </div>
        </div>

      </div>
    </header>
  )
}
