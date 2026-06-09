'use client'

import { useState, useMemo } from 'react'
import {
  Shield, Search, Download, ChevronUp, ChevronDown,
  RefreshCw, Eye, Plus, Edit2, Trash2, LogIn, LogOut, FileDown, Users,
} from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { PageHeader } from '@/components/layout/PageHeader'
import { useToast } from '@/context/ToastContext'
import { MOCK_AUDIT } from '@/lib/mock-data'
import { AuditAction, AuditModule, UserRole } from '@/types'

/* ─── config ─── */
const ACTION_CONFIG: Record<AuditAction, {
  label: string; icon: React.ReactNode; color: string; bg: string
}> = {
  CREATE: { label: 'Create', icon: <Plus size={25} />,     color: '#34d399', bg: 'rgba(52,211,153,0.12)'  },
  UPDATE: { label: 'Update', icon: <Edit2 size={25} />,    color: '#818cf8', bg: 'rgba(129,140,248,0.12)' },
  DELETE: { label: 'Delete', icon: <Trash2 size={25} />,   color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
  LOGIN:  { label: 'Login',  icon: <LogIn size={25} />,    color: '#60a5fa', bg: 'rgba(96,165,250,0.12)'  },
  LOGOUT: { label: 'Logout', icon: <LogOut size={25} />,   color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' },
  EXPORT: { label: 'Export', icon: <FileDown size={25} />, color: '#fbbf24', bg: 'rgba(251,191,36,0.12)'  },
  VIEW:   { label: 'View',   icon: <Eye size={25} />,      color: '#94a3b8', bg: 'rgba(148,163,184,0.10)' },
}

const ROLE_CONFIG: Record<UserRole, { label: string; color: string; bg: string }> = {
  admin:          { label: 'Admin',   color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
  hr_operator:    { label: 'HR Ops',  color: '#34d399', bg: 'rgba(52,211,153,0.12)'  },
  sales_operator: { label: 'Sales',   color: '#fbbf24', bg: 'rgba(251,191,36,0.12)'  },
}

const MODULE_COLOR: Record<AuditModule, string> = {
  Candidates: '#818cf8',
  Leads:      '#60a5fa',
  Jobs:       '#fbbf24',
  Email:      '#34d399',
  Settings:   '#94a3b8',
  System:     '#f87171',
  Analytics:  '#a78bfa',
  Auth:       '#e2e8f0',
}

const ALL_ACTIONS: AuditAction[] = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'EXPORT', 'VIEW']
const ALL_MODULES: AuditModule[] = ['Candidates', 'Leads', 'Jobs', 'Email', 'Settings', 'System', 'Analytics', 'Auth']
const ACCENT = '#f87171'

function formatTime(ts: string) {
  const d = new Date(ts)
  return {
    date: d.toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' }),
    time: d.toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' }),
  }
}

function downloadCSV(rows: Record<string, unknown>[], filename: string) {
  const headers = Object.keys(rows[0])
  const csv = [
    headers.join(','),
    ...rows.map(r => headers.map(h => `"${String(r[h]).replace(/"/g, '""')}"`).join(',')),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  URL.revokeObjectURL(url)
}

export default function AuditPage() {
  const { addToast } = useToast()

  const [search,       setSearch]       = useState('')
  const [filterAction, setFilterAction] = useState<AuditAction | 'all'>('all')
  const [filterModule, setFilterModule] = useState<AuditModule | 'all'>('all')
  const [filterRole,   setFilterRole]   = useState<UserRole | 'all'>('all')
  const [sortDesc,     setSortDesc]     = useState(true)
  const [page,         setPage]         = useState(1)
  const PAGE_SIZE = 10

  const filtered = useMemo(() => {
    let rows = [...MOCK_AUDIT]
    if (search)
      rows = rows.filter(r =>
        [r.userName, r.target, r.details, r.ip].some(v => v.toLowerCase().includes(search.toLowerCase()))
      )
    if (filterAction !== 'all') rows = rows.filter(r => r.action   === filterAction)
    if (filterModule !== 'all') rows = rows.filter(r => r.module   === filterModule)
    if (filterRole   !== 'all') rows = rows.filter(r => r.userRole === filterRole)
    rows.sort((a, b) => {
      const diff = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      return sortDesc ? -diff : diff
    })
    return rows
  }, [search, filterAction, filterModule, filterRole, sortDesc])

  const totalPages  = Math.ceil(filtered.length / PAGE_SIZE)
  const paged       = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const uniqueUsers = new Set(MOCK_AUDIT.map(r => r.userName)).size
  const deleteCount = MOCK_AUDIT.filter(r => r.action === 'DELETE').length
  const exportCount = MOCK_AUDIT.filter(r => r.action === 'EXPORT').length
  const hasFilters  = !!(search || filterAction !== 'all' || filterModule !== 'all' || filterRole !== 'all')

  const exportAudit = () => {
    const rows = filtered.map(r => ({
      Timestamp: r.timestamp, User: r.userName, Role: r.userRole,
      Action: r.action, Module: r.module, Target: r.target, Details: r.details, IP: r.ip,
    }))
    downloadCSV(rows, `audit_trail_${new Date().toISOString().split('T')[0]}.csv`)
    addToast('success', 'Audit Exported', `${rows.length} entries exported to CSV.`)
  }

  const reset = () => {
    setSearch(''); setFilterAction('all'); setFilterModule('all'); setFilterRole('all'); setPage(1)
  }

  return (
    <div className="space-y-6">

      {/* ── Banner ── */}
      <PageHeader
        title="Audit Trail"
        subtitle={`Complete activity log — ${MOCK_AUDIT.length} entries · Admin access only`}
        icon={<Shield size={25} />}
        accent={ACCENT}
        gradient="linear-gradient(135deg, #1c0505 0%, #450a0a 40%, #7f1d1d 70%, #b91c1c 100%)"
        stats={[
          { label: 'Total Events', value: MOCK_AUDIT.length },
          { label: 'Filtered',     value: filtered.length   },
        ]}
        action={
          <div className="flex items-center gap-2">
            {hasFilters && (
              <button onClick={reset}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-bold transition-opacity hover:opacity-85"
                style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.22)', color: 'white' }}>
                <RefreshCw size={25} /> Reset
              </button>
            )}
            <button onClick={exportAudit}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-bold transition-opacity hover:opacity-85"
              style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.30)', color: 'white' }}>
              <Download size={25} /> Export CSV
            </button>
          </div>
        }
      />

      {/* ── KPI row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Events',  value: MOCK_AUDIT.length, icon: <Shield size={25} />,   color: ACCENT,    bg: `${ACCENT}12`            },
          { label: 'Unique Users',  value: uniqueUsers,       icon: <Users size={25} />,    color: '#818cf8', bg: 'rgba(129,140,248,0.10)' },
          { label: 'Deletions',     value: deleteCount,       icon: <Trash2 size={25} />,   color: '#f87171', bg: 'rgba(248,113,113,0.10)' },
          { label: 'Exports',       value: exportCount,       icon: <FileDown size={25} />, color: '#fbbf24', bg: 'rgba(251,191,36,0.10)'  },
        ].map(stat => (
          <div key={stat.label} className="glass p-6 flex items-center gap-5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: stat.bg, color: stat.color, boxShadow: `0 0 18px ${stat.color}18` }}>
              {stat.icon}
            </div>
            <div>
              <p className="text-[2rem] font-black leading-none tabular-nums" style={{ color: stat.color }}>
                {stat.value}
              </p>
              <p className="text-[12px] mt-1 font-medium" style={{ color: 'var(--muted)' }}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Action filter pills ── */}
      <div className="flex gap-2 flex-wrap">
        {/* All */}
        <button
          onClick={() => { setFilterAction('all'); setPage(1) }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all"
          style={{
            background: filterAction === 'all' ? `${ACCENT}15` : 'var(--muted-bg)',
            color:      filterAction === 'all' ? ACCENT         : 'var(--muted)',
            border:     filterAction === 'all' ? `1px solid ${ACCENT}35` : '1px solid var(--card-border)',
          }}>
          All Actions
          <span className="text-[11px] font-black px-2 py-0.5 rounded-lg"
            style={{
              background: filterAction === 'all' ? `${ACCENT}22` : 'rgba(255,255,255,0.06)',
              color:      filterAction === 'all' ? ACCENT          : 'var(--muted)',
            }}>
            {MOCK_AUDIT.length}
          </span>
        </button>

        {ALL_ACTIONS.map(a => {
          const count  = MOCK_AUDIT.filter(r => r.action === a).length
          const cfg    = ACTION_CONFIG[a]
          const active = filterAction === a
          if (!count) return null
          return (
            <button key={a}
              onClick={() => { setFilterAction(active ? 'all' : a); setPage(1) }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all"
              style={{
                background: active ? cfg.bg                       : 'var(--muted-bg)',
                color:      active ? cfg.color                    : 'var(--muted)',
                border:     active ? `1px solid ${cfg.color}45`  : '1px solid var(--card-border)',
              }}>
              <span style={{ color: active ? cfg.color : 'var(--muted)' }}>{cfg.icon}</span>
              {cfg.label}
              <span className="text-[11px] font-black px-2 py-0.5 rounded-lg"
                style={{
                  background: active ? `${cfg.color}20`   : 'rgba(255,255,255,0.06)',
                  color:      active ? cfg.color            : 'var(--muted)',
                }}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* ── Filter bar ── */}
      <div className="glass p-6 flex flex-col sm:flex-row flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-60">
          <Search size={25} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--muted)' }} />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search user, target, details, IP…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-[13px] outline-none"
            style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--foreground)' }}
          />
        </div>

        <select
          value={filterModule}
          onChange={e => { setFilterModule(e.target.value as AuditModule | 'all'); setPage(1) }}
          className="px-4 py-2.5 rounded-xl text-[13px] outline-none cursor-pointer"
          style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--foreground)' }}>
          <option value="all">All Modules</option>
          {ALL_MODULES.map(m => <option key={m} value={m}>{m}</option>)}
        </select>

        <select
          value={filterRole}
          onChange={e => { setFilterRole(e.target.value as UserRole | 'all'); setPage(1) }}
          className="px-4 py-2.5 rounded-xl text-[13px] outline-none cursor-pointer"
          style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--foreground)' }}>
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="hr_operator">HR Operator</option>
          <option value="sales_operator">Sales Operator</option>
        </select>

        <button
          onClick={() => setSortDesc(p => !p)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-colors shrink-0"
          style={{ background: 'var(--muted-bg)', border: '1px solid var(--card-border)', color: 'var(--muted)' }}>
          {sortDesc ? <ChevronDown size={25} /> : <ChevronUp size={25} />}
          {sortDesc ? 'Newest first' : 'Oldest first'}
        </button>
      </div>

      {/* Results meta */}
      <div className="flex items-center gap-2 px-1">
        <p className="text-[13px] font-medium" style={{ color: 'var(--muted)' }}>
          Showing{' '}
          <span className="font-bold" style={{ color: 'var(--foreground)' }}>{paged.length}</span>
          {' '}of{' '}
          <span className="font-bold" style={{ color: 'var(--foreground)' }}>{filtered.length}</span>
          {' '}entries
        </p>
        {hasFilters && (
          <button onClick={reset}
            className="text-[12px] font-bold"
            style={{ color: ACCENT }}>
            · Clear filters
          </button>
        )}
      </div>

      {/* ── Table ── */}
      <div className="glass overflow-hidden" style={{ padding: 0 }}>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: '920px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                {[
                  { label: 'Timestamp'       },
                  { label: 'User'            },
                  { label: 'Action'          },
                  { label: 'Module'          },
                  { label: 'Target / Details'},
                  { label: 'IP Address'      },
                ].map(col => (
                  <th key={col.label}
                    className="text-left px-7 py-5 text-[11.5px] font-bold uppercase tracking-widest"
                    style={{ color: 'var(--muted)' }}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center text-[14px]" style={{ color: 'var(--muted)' }}>
                    No audit entries match the current filters.
                  </td>
                </tr>
              ) : paged.map((entry, i) => {
                const actionCfg = ACTION_CONFIG[entry.action]
                const roleCfg   = ROLE_CONFIG[entry.userRole]
                const modColor  = MODULE_COLOR[entry.module]
                const { date, time } = formatTime(entry.timestamp)
                return (
                  <tr key={entry.id}
                    style={{ borderBottom: i < paged.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.025)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

                    {/* Timestamp */}
                    <td className="px-7 py-5 whitespace-nowrap">
                      <p className="text-[12.5px] font-medium font-mono" style={{ color: 'var(--foreground)' }}>{date}</p>
                      <p className="text-[11.5px] font-mono mt-0.5"     style={{ color: 'var(--muted)'      }}>{time}</p>
                    </td>

                    {/* User */}
                    <td className="px-7 py-5">
                      <div className="flex items-center gap-3">
                        <Avatar
                          initials={entry.userName.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                          size="md"
                        />
                        <div>
                          <p className="text-[13.5px] font-bold leading-none whitespace-nowrap" style={{ color: 'var(--foreground)' }}>
                            {entry.userName}
                          </p>
                          <span className="inline-block mt-1.5 text-[11px] font-bold px-2 py-0.5 rounded-lg"
                            style={{ background: roleCfg.bg, color: roleCfg.color }}>
                            {roleCfg.label}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Action */}
                    <td className="px-7 py-5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-xl"
                        style={{ background: actionCfg.bg, color: actionCfg.color }}>
                        {actionCfg.icon}
                        {actionCfg.label}
                      </span>
                    </td>

                    {/* Module */}
                    <td className="px-7 py-5 whitespace-nowrap">
                      <span className="text-[13px] font-semibold px-2.5 py-1 rounded-lg"
                        style={{ background: `${modColor}10`, color: modColor }}>
                        {entry.module}
                      </span>
                    </td>

                    {/* Target / Details */}
                    <td className="px-7 py-5">
                      <p className="text-[13px] font-semibold"    style={{ color: 'var(--foreground)' }}>{entry.target}</p>
                      <p className="text-[12px] mt-0.5 max-w-xs" style={{ color: 'var(--muted)'      }}>{entry.details}</p>
                    </td>

                    {/* IP */}
                    <td className="px-7 py-5 whitespace-nowrap">
                      <span className="text-[12px] font-mono" style={{ color: 'var(--muted)' }}>{entry.ip}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-7 py-5"
            style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <span className="text-[13px] font-medium" style={{ color: 'var(--muted)' }}>
              {filtered.length} entries · Page{' '}
              <span className="font-bold" style={{ color: 'var(--foreground)' }}>{page}</span>
              {' '}of {totalPages}
            </span>
            <div className="flex gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className="w-9 h-9 rounded-xl text-[13px] font-bold transition-all"
                  style={{
                    background: p === page ? ACCENT       : 'var(--muted-bg)',
                    color:      p === page ? 'white'      : 'var(--muted)',
                    border:     p === page ? `1px solid ${ACCENT}` : '1px solid var(--card-border)',
                    boxShadow:  p === page ? `0 0 12px ${ACCENT}40` : 'none',
                  }}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  )
}
