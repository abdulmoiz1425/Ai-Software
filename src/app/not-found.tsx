import Link from 'next/link'

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center text-center px-6"
      style={{ background: 'var(--background)' }}
    >
      {/* Glowing number */}
      <div className="relative mb-6 select-none">
        <p
          className="text-[10rem] font-black leading-none tracking-tighter"
          style={{
            background: 'linear-gradient(135deg, var(--accent), #a78bfa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 60px rgba(99,102,241,0.35))',
          }}
        >
          404
        </p>
        <div
          className="absolute inset-0 rounded-full blur-3xl opacity-20 -z-10"
          style={{ background: 'var(--accent)' }}
        />
      </div>

      <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>
        Page not found
      </h1>
      <p className="text-sm max-w-xs leading-relaxed mb-8" style={{ color: 'var(--muted)' }}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved to another URL.
      </p>

      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold text-white transition-opacity hover:opacity-80"
        style={{ background: 'var(--accent)' }}
      >
        Back to Dashboard
      </Link>
    </div>
  )
}
