import { NextRequest } from 'next/server'
import { withAuth } from '@/lib/auth-guard'
import { ok, created, err } from '@/lib/api-response'
import { prisma } from '@/lib/prisma'
import type { UserRole, CandidateStatus } from '@/types'

const HR: UserRole[] = ['hr_operator', 'admin']

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toCandidate(c: any) {
  return {
    id:             String(c.id),
    name:           String(c.name),
    email:          String(c.email),
    phone:          String(c.phone),
    skills:         (c.skills ?? []) as string[],
    experience:     String(c.experience),
    education:      String(c.education),
    aiScore:        Number(c.aiScore ?? 0),
    aiSummary:      String(c.aiSummary ?? ''),
    strengths:      (c.strengths ?? []) as string[],
    weaknesses:     (c.weaknesses ?? []) as string[],
    status:         String(c.status) as CandidateStatus,
    jobId:          String(c.jobId),
    uploadedAt:     c.uploadedAt instanceof Date ? c.uploadedAt.toISOString() : String(c.uploadedAt),
    interviewNotes: (c.interviewNotes as string | undefined) ?? undefined,
    starRating:     (c.starRating as number | undefined) ?? undefined,
  }
}

export const GET = withAuth(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const jobId  = searchParams.get('jobId')
  const status = searchParams.get('status')
  const search = searchParams.get('search')

  const candidates = await prisma.candidate.findMany({
    where: {
      ...(jobId  ? { jobId }                                 : {}),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(status ? { status: status as any }                 : {}),
      ...(search ? {
        OR: [
          { name:  { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      } : {}),
    },
    orderBy: { uploadedAt: 'desc' },
  })

  return ok(candidates.map(toCandidate))
})

export const POST = withAuth(async (req: NextRequest) => {
  const body = await req.json()
  const {
    name, email, phone, skills = [], experience = '', education = '',
    aiScore = 0, aiSummary = '', strengths = [], weaknesses = [],
    status = 'new', jobId,
  } = body

  if (!name?.trim() || !email?.trim() || !jobId?.trim()) {
    return err('Name, email and jobId are required')
  }

  const jobExists = await prisma.job.findUnique({ where: { id: jobId }, select: { id: true } })
  if (!jobExists) return err('Job not found', 404)

  const candidate = await prisma.candidate.create({
    data: {
      name:       name.trim(),
      email:      email.trim(),
      phone:      String(phone ?? '').trim(),
      skills:     Array.isArray(skills)     ? skills.map(String)     : [],
      experience: String(experience).trim(),
      education:  String(education).trim(),
      aiScore:    Number(aiScore),
      aiSummary:  String(aiSummary).trim(),
      strengths:  Array.isArray(strengths)  ? strengths.map(String)  : [],
      weaknesses: Array.isArray(weaknesses) ? weaknesses.map(String) : [],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      status:     status as any,
      jobId,
    },
  })

  return created(toCandidate(candidate))
}, HR)
