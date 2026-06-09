import { NextRequest } from 'next/server'
import { withAuth } from '@/lib/auth-guard'
import { ok, created, err } from '@/lib/api-response'
import { prisma } from '@/lib/prisma'
import type { UserRole } from '@/types'

const SALES: UserRole[] = ['sales_operator', 'admin']

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toLead(l: any) {
  return {
    id:               String(l.id),
    companyName:      String(l.companyName),
    contactPerson:    String(l.contactPerson),
    industry:         String(l.industry),
    aiScore:          Number(l.aiScore),
    urgencyScore:     Number(l.urgencyScore),
    budgetPotential:  String(l.budgetPotential),
    industryFit:      Number(l.industryFit),
    priority:         String(l.priority) as 'high' | 'medium' | 'low',
    stage:            String(l.stage) as 'new_lead' | 'contacted' | 'qualified' | 'converted',
    lastActivity:     l.lastActivity instanceof Date
      ? l.lastActivity.toISOString().split('T')[0]
      : String(l.lastActivity).split('T')[0],
    assignedRep:      String(l.assignedRep),
    emailStatus:      String(l.emailStatus) as 'not_sent' | 'draft_ready' | 'sent' | 'opened' | 'replied',
    nextAction:       (l.nextAction as string | null) ?? undefined,
    interactionHistory: ((l.interactions ?? []) as any[]).map(i => ({
      id:          String(i.id),
      type:        String(i.type) as 'email' | 'call' | 'meeting' | 'note',
      description: String(i.description),
      timestamp:   i.timestamp instanceof Date ? i.timestamp.toISOString() : String(i.timestamp),
    })),
  }
}

export const GET = withAuth(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const stage    = searchParams.get('stage')
  const priority = searchParams.get('priority')
  const rep      = searchParams.get('rep')

  const leads = await prisma.lead.findMany({
    where: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(stage    ? { stage:    stage    as any } : {}),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(priority ? { priority: priority as any } : {}),
      ...(rep      ? { assignedRep: rep }          : {}),
    },
    include:  { interactions: { orderBy: { timestamp: 'asc' } } },
    orderBy:  { lastActivity: 'desc' },
  })

  return ok(leads.map(toLead))
})

export const POST = withAuth(async (req: NextRequest) => {
  const body = await req.json()
  const {
    companyName, contactPerson, industry = '', aiScore = 0, urgencyScore = 0,
    budgetPotential = '', industryFit = 0, priority = 'medium', stage = 'new_lead',
    assignedRep = '', emailStatus = 'not_sent', nextAction,
  } = body

  if (!companyName?.trim() || !contactPerson?.trim()) {
    return err('companyName and contactPerson are required')
  }

  const lead = await prisma.lead.create({
    data: {
      companyName:     companyName.trim(),
      contactPerson:   contactPerson.trim(),
      industry:        String(industry).trim(),
      aiScore:         Number(aiScore),
      urgencyScore:    Number(urgencyScore),
      budgetPotential: String(budgetPotential).trim(),
      industryFit:     Number(industryFit),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      priority:        priority as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      stage:           stage as any,
      lastActivity:    new Date(),
      assignedRep:     String(assignedRep).trim(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      emailStatus:     emailStatus as any,
      nextAction:      nextAction ? String(nextAction).trim() : null,
    },
    include: { interactions: true },
  })

  return created(toLead(lead))
}, SALES)
