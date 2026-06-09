import { NextRequest } from 'next/server'
import { withAuth } from '@/lib/auth-guard'
import { ok, err, noContent } from '@/lib/api-response'
import { prisma } from '@/lib/prisma'
import type { UserRole } from '@/types'

const HR: UserRole[] = ['hr_operator', 'admin']

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toJob(j: any) {
  return {
    id:             String(j.id),
    title:          String(j.title),
    department:     String(j.department),
    description:    String(j.description),
    requiredSkills: (j.requiredSkills ?? []) as string[],
    status:         String(j.status) as 'open' | 'closed' | 'paused',
    candidateCount: Number(j._count?.candidates ?? 0),
    createdAt:      j.createdAt instanceof Date ? j.createdAt.toISOString() : String(j.createdAt),
  }
}

export const GET = withAuth(async (_req: NextRequest, _session, params) => {
  const id = params?.id
  if (!id) return err('Missing job id', 400)

  const job = await prisma.job.findUnique({
    where: { id },
    include: { _count: { select: { candidates: true } } },
  })

  if (!job) return err('Job not found', 404)
  return ok(toJob(job))
})

export const PUT = withAuth(async (req: NextRequest, _session, params) => {
  const id = params?.id
  if (!id) return err('Missing job id', 400)

  const exists = await prisma.job.findUnique({ where: { id }, select: { id: true } })
  if (!exists) return err('Job not found', 404)

  const body = await req.json()
  const { title, department, description, requiredSkills, status } = body

  const job = await prisma.job.update({
    where: { id },
    data: {
      ...(title          !== undefined ? { title:          title.trim()                              } : {}),
      ...(department     !== undefined ? { department:     department.trim()                         } : {}),
      ...(description    !== undefined ? { description:    String(description).trim()                } : {}),
      ...(requiredSkills !== undefined ? { requiredSkills: Array.isArray(requiredSkills) ? requiredSkills.map(String) : [] } : {}),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(status         !== undefined ? { status:         status as any                             } : {}),
    },
    include: { _count: { select: { candidates: true } } },
  })

  return ok(toJob(job))
}, HR)

export const DELETE = withAuth(async (_req: NextRequest, _session, params) => {
  const id = params?.id
  if (!id) return err('Missing job id', 400)

  const exists = await prisma.job.findUnique({ where: { id }, select: { id: true } })
  if (!exists) return err('Job not found', 404)

  await prisma.job.delete({ where: { id } })
  return noContent()
}, HR)
