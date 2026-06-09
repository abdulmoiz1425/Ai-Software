'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Mail, Lock, Eye, EyeOff, Loader2, Zap } from 'lucide-react'

const DEMO_ACCOUNTS = [
  { label: 'Admin',          email: 'admin@company.com',  role: 'Administrator',  color: '#f97316', avatar: 'AR' },
  { label: 'HR Operator',    email: 'sarah@company.com',  role: 'HR Operator',    color: '#60a5fa', avatar: 'SA' },
  { label: 'Sales Operator', email: 'james@company.com',  role: 'Sales Operator', color: '#34d399', avatar: 'JP' },
]

export default function LoginPage() {
  const router = useRouter()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    setLoading(false)

    if (!res?.ok) {
      setError('Invalid email or password. Please try again.')
      return
    }

    // Fetch session to get role for redirect
    const sessionRes  = await fetch('/api/auth/session')
    const session     = await sessionRes.json()
    const role        = session?.user?.role

    const dest = role === 'hr_operator'    ? '/hr-dashboard'
               : role === 'sales_operator' ? '/sales-dashboard'
               : '/dashboard'

    router.push(dest)
    router.refresh()
  }

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail)
    setPassword('password123')
    setError('')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #020817 0%, #0c1225 40%, #0f1a35 70%, #080d1a 100%)',
      }}>

      {/* Background orbs */}
      <div className="fixed top-0 left-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 65%)', filter: 'blur(40px)' }} />
      <div className="fixed bottom-0 right-1/4 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.10) 0%, transparent 65%)', filter: 'blur(40px)' }} />

      <div className="w-full max-w-md relative">

        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 8px 32px rgba(99,102,241,0.40)',
            }}>
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-[28px] font-black text-white tracking-tight">AI Workspace</h1>
          <p className="text-[13px] mt-1" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Recruitment &amp; Sales Intelligence Platform
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.10)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.50)',
          }}>

          <h2 className="text-[20px] font-black text-white mb-1">Welcome back</h2>
          <p className="text-[13px] mb-6" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Sign in to your account to continue
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email */}
            <div>
              <label className="block text-[12px] font-semibold mb-1.5"
                style={{ color: 'rgba(255,255,255,0.55)' }}>
                Email address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: 'rgba(255,255,255,0.30)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-[13px] text-white outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.10)',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'rgba(99,102,241,0.60)')}
                  onBlur={e  => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)')}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[12px] font-semibold mb-1.5"
                style={{ color: 'rgba(255,255,255,0.55)' }}>
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: 'rgba(255,255,255,0.30)' }} />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-10 py-3 rounded-xl text-[13px] text-white outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.10)',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'rgba(99,102,241,0.60)')}
                  onBlur={e  => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)')}
                />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: 'rgba(255,255,255,0.35)' }}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl px-4 py-3 text-[12px] font-medium"
                style={{ background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.25)', color: '#f87171' }}>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-[14px] font-bold text-white transition-all flex items-center justify-center gap-2"
              style={{
                background: loading
                  ? 'rgba(99,102,241,0.50)'
                  : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(99,102,241,0.40)',
              }}>
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Signing in...</>
                : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
            <span className="text-[11px] font-medium" style={{ color: 'rgba(255,255,255,0.25)' }}>
              DEMO ACCOUNTS
            </span>
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
          </div>

          {/* Demo account quick-fill */}
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map(acc => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc.email)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                onMouseEnter={e => {
                  e.currentTarget.style.background   = `${acc.color}0d`
                  e.currentTarget.style.borderColor  = `${acc.color}30`
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background  = 'rgba(255,255,255,0.03)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-black shrink-0"
                  style={{ background: `${acc.color}18`, color: acc.color }}>
                  {acc.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-white">{acc.label}</p>
                  <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.40)' }}>{acc.email}</p>
                </div>
                <span className="text-[10px] font-bold px-2 py-1 rounded-full shrink-0"
                  style={{ background: `${acc.color}15`, color: acc.color }}>
                  {acc.role}
                </span>
              </button>
            ))}
          </div>

          <p className="text-center text-[11px] mt-4" style={{ color: 'rgba(255,255,255,0.25)' }}>
            All demo accounts use password: <span className="font-mono font-bold" style={{ color: 'rgba(255,255,255,0.45)' }}>password123</span>
          </p>
        </div>
      </div>
    </div>
  )
}
