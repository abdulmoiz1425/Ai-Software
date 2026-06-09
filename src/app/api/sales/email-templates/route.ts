import { withAuth } from '@/lib/auth-guard'
import { ok } from '@/lib/api-response'
import { prisma } from '@/lib/prisma'

export const GET = withAuth(async () => {
  const templates = await prisma.emailTemplate.findMany({ orderBy: { name: 'asc' } })

  return ok(templates.map(t => ({
    id:      t.id,
    name:    t.name,
    subject: t.subject,
    body:    t.body,
    type:    String(t.type) as 'intro' | 'followup' | 'proposal' | 'meeting' | 'thankyou',
  })))
})
