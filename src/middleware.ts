import NextAuth from 'next-auth'
import { authConfig } from '@/auth.config'
import { NextResponse } from 'next/server'

// Initialise NextAuth with the Edge-safe config (no Prisma).
// Middleware runs on the Edge Runtime which has no Node.js built-ins,
// so we must NOT import from auth.ts (which pulls in @prisma/client).
const { auth } = NextAuth(authConfig)

export default auth(req => {
  const { pathname } = req.nextUrl
  const isLoggedIn   = !!req.auth

  const isAuthPage  = pathname.startsWith('/login')
  const isPublicApi = pathname.startsWith('/api/auth')

  if (isPublicApi) return NextResponse.next()

  if (isLoggedIn && isAuthPage) {
    const role = req.auth?.user?.role
    const dest  = role === 'hr_operator'    ? '/hr-dashboard'
                : role === 'sales_operator' ? '/sales-dashboard'
                : '/dashboard'
    return NextResponse.redirect(new URL(dest, req.url))
  }

  if (!isLoggedIn && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
