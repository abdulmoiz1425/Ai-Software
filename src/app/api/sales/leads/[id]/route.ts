import { NextRequest } from 'next/server'
import { withAuth } from '@/lib/auth-guard'
import { ok, err, noContent } from '@/lib/api-response'
import { prisma } from '@/lib/prisma'
import type { UserRole } from '@/types'

const SALES:  UserRole[] = ['sales_operator', 'admin']
const ADMIN:  UserRole[] = ['admin']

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

export const GET = withAuth(async (_req: NextRequest, _session, params) => {
  const id = params?.id
  if (!id) return err('Missing lead id', 400)

  const lead = await prisma.lead.findUnique({
    where:   { id },
    include: { interactions: { orderBy: { timestamp: 'asc' } } },
  })
  if (!lead) return err('Lead not found', 404)
  return ok(toLead(lead))
})

export const PUT = withAuth(async (req: NextRequest, _session, params) => {
  const id = params?.id
  if (!id) return err('Missing lead id', 400)

  const exists = await prisma.lead.findUnique({ where: { id }, select: { id: true } })
  if (!exists) return err('Lead not found', 404)

  const body = await req.json()
  const {
    companyName, contactPerson, industry, aiScore, urgencyScore, budgetPotential,
    industryFit, priority, stage, lastActivity, assignedRep, emailStatus, nextAction,
    addInteraction,
  } = body

  const lead = await prisma.lead.update({
    where: { id },
    data: {
      ...(companyName     !== undefined ? { companyName:     companyName.trim()                      } : {}),
      ...(contactPerson   !== undefined ? { contactPerson:   contactPerson.trim()                    } : {}),
      ...(industry        !== undefined ? { industry:        String(industry).trim()                 } : {}),
      ...(aiScore         !== undefined ? { aiScore:         Number(aiScore)                         } : {}),
      ...(urgencyScore    !== undefined ? { urgencyScore:    Number(urgencyScore)                    } : {}),
      ...(budgetPotential !== undefined ? { budgetPotential: String(budgetPotential).trim()          } : {}),
      ...(industryFit     !== undefined ? { industryFit:     Number(industryFit)                     } : {}),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(priority        !== undefined ? { priority:        priority as any                         } : {}),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(stage           !== undefined ? { stage:           stage as any                            } : {}),
      ...(lastActivity    !== undefined ? { lastActivity:    new Date(lastActivity)                  } : {}),
      ...(assignedRep     !== undefined ? { assignedRep:     String(assignedRep).trim()              } : {}),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(emailStatus     !== undefined ? { emailStatus:     emailStatus as any                      } : {}),
      ...(nextAction      !== undefined ? { nextAction:      nextAction ? String(nextAction) : null  } : {}),
    },
    include: { interactions: { orderBy: { timestamp: 'asc' } } },
  })

  // Optionally add an interaction inline
  if (addInteraction && typeof addInteraction === 'object') {
    const { type, description } = addInteraction
    if (type && description) {
      await prisma.interaction.create({
        data: {
          leadId:      id,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          type:        type as any,
          description: String(description),
        },
      })
      // Re-fetch to include the new interaction
      const updated = await prisma.lead.findUnique({
        where:   { id },
        include: { interactions: { orderBy: { timestamp: 'asc' } } },
      })
      if (updated) return ok(toLead(updated))
    }
  }

  return ok(toLead(lead))
}, SALES)

export const DELETE = withAuth(async (_req: NextRequest, _session, params) => {
  const id = params?.id
  if (!id) return err('Missing lead id', 400)

  const exists = await prisma.lead.findUnique({ where: { id }, select: { id: true } })
  if (!exists) return err('Lead not found', 404)

  await prisma.lead.delete({ where: { id } })
  return noContent()
}, ADMIN)
