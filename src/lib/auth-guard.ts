import { auth } from '@/auth'
import { NextRequest, NextResponse } from 'next/server'
import { UserRole } from '@/types'

export type AuthedSession = {
  user: {
    id:     string
    name:   string
    email:  string
    role:   UserRole
    avatar: string
  }
}

export type AuthedHandler = (
  req: NextRequest,
  session: AuthedSession,
  params?: Record<string, string>
) => Promise<Response>

/* Next.js 16: params is now a Promise */
type RouteContext = { params: Promise<Record<string, string>> }

/**
 * Wraps an API route handler with authentication + optional role guard.
 *
 * Usage:
 *   export const GET = withAuth(handler)               // any logged-in user
 *   export const POST = withAuth(handler, ['admin'])    // admin only
 */
export function withAuth(handler: AuthedHandler, allowedRoles?: UserRole[]) {
  return async (req: NextRequest, ctx?: RouteContext) => {
    const session = (await auth()) as AuthedSession | null

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized — please sign in' },
        { status: 401 }
      )
    }

    if (allowedRoles && !allowedRoles.includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: `Forbidden — requires role: ${allowedRoles.join(' | ')}` },
        { status: 403 }
      )
    }

    /* Await params if provided (Next.js 16 async params) */
    const resolvedParams = ctx?.params ? await ctx.params : undefined

    return handler(req, session, resolvedParams)
  }
}
