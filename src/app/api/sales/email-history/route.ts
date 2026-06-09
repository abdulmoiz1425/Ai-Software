import { NextRequest } from 'next/server'
import { withAuth } from '@/lib/auth-guard'
import { ok, created, err } from '@/lib/api-response'
import { prisma } from '@/lib/prisma'
import type { UserRole } from '@/types'

const SALES: UserRole[] = ['sales_operator', 'admin']

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toHistory(e: any) {
  return {
    id:            String(e.id),
    leadId:        String(e.leadId),
    companyName:   String(e.companyName),
    contactPerson: String(e.contactPerson),
    subject:       String(e.subject),
    body:          String(e.body ?? ''),
    status:        String(e.status) as 'not_sent' | 'draft_ready' | 'sent' | 'opened' | 'replied',
    sentAt:        e.sentAt instanceof Date ? e.sentAt.toISOString() : String(e.sentAt),
  }
}

export const GET = withAuth(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const leadId = searchParams.get('leadId')

  const history = await prisma.emailHistory.findMany({
    where:   leadId ? { leadId } : undefined,
    orderBy: { sentAt: 'desc' },
    take:    50,
  })

  return ok(history.map(toHistory))
})

export const POST = withAuth(async (req: NextRequest) => {
  const body = await req.json()
  const { leadId, companyName, contactPerson, subject, body: emailBody = '', status = 'sent', sentByUserId } = body

  if (!leadId || !companyName || !subject) {
    return err('leadId, companyName and subject are required')
  }

  const exists = await prisma.lead.findUnique({ where: { id: leadId }, select: { id: true } })
  if (!exists) return err('Lead not found', 404)

  const entry = await prisma.emailHistory.create({
    data: {
      leadId,
      companyName:   String(companyName).trim(),
      contactPerson: String(contactPerson ?? '').trim(),
      subject:       String(subject).trim(),
      body:          String(emailBody).trim(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      status:        status as any,
      sentByUserId:  sentByUserId ?? null,
    },
  })

  return created(toHistory(entry))
}, SALES)
