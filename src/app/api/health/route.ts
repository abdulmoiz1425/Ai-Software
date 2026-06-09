import { withAuth } from '@/lib/auth-guard'
import { ok } from '@/lib/api-response'
import { NextRequest } from 'next/server'

export const GET = withAuth(async (_req: NextRequest, session) => {
  return ok({
    status:    'ok',
    user:      session.user.name,
    role:      session.user.role,
    timestamp: new Date().toISOString(),
  })
})
