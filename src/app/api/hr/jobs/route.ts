import { NextRequest } from 'next/server'
import { withAuth } from '@/lib/auth-guard'
import { ok, created, err } from '@/lib/api-response'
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

export const GET = withAuth(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const status     = searchParams.get('status')
  const department = searchParams.get('department')

  const jobs = await prisma.job.findMany({
    where: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(status     ? { status: status as any }     : {}),
      ...(department ? { department }                : {}),
    },
    include: { _count: { select: { candidates: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return ok(jobs.map(toJob))
})

export const POST = withAuth(async (req: NextRequest) => {
  const body = await req.json()
  const { title, department, description = '', requiredSkills = [] } = body

  if (!title?.trim() || !department?.trim()) {
    return err('Title and department are required')
  }

  const job = await prisma.job.create({
    data: {
      title:          title.trim(),
      department:     department.trim(),
      description:    String(description).trim(),
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills.map(String) : [],
    },
    include: { _count: { select: { candidates: true } } },
  })

  return created(toJob(job))
}, HR)
