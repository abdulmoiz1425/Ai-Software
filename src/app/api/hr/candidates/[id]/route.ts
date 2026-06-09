import { NextRequest } from 'next/server'
import { withAuth } from '@/lib/auth-guard'
import { ok, err, noContent } from '@/lib/api-response'
import { prisma } from '@/lib/prisma'
import type { UserRole, CandidateStatus } from '@/types'

const HR:    UserRole[] = ['hr_operator', 'admin']
const ADMIN: UserRole[] = ['admin']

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

export const GET = withAuth(async (_req: NextRequest, _session, params) => {
  const id = params?.id
  if (!id) return err('Missing candidate id', 400)

  const candidate = await prisma.candidate.findUnique({ where: { id } })
  if (!candidate) return err('Candidate not found', 404)
  return ok(toCandidate(candidate))
})

export const PUT = withAuth(async (req: NextRequest, _session, params) => {
  const id = params?.id
  if (!id) return err('Missing candidate id', 400)

  const exists = await prisma.candidate.findUnique({ where: { id }, select: { id: true } })
  if (!exists) return err('Candidate not found', 404)

  const body = await req.json()
  const { status, interviewNotes, starRating, name, email, phone, skills,
          experience, education, aiScore, aiSummary, strengths, weaknesses } = body

  const candidate = await prisma.candidate.update({
    where: { id },
    data: {
      ...(name           !== undefined ? { name:           name.trim()                                } : {}),
      ...(email          !== undefined ? { email:          email.trim()                               } : {}),
      ...(phone          !== undefined ? { phone:          String(phone).trim()                       } : {}),
      ...(skills         !== undefined ? { skills:         Array.isArray(skills) ? skills.map(String) : [] } : {}),
      ...(experience     !== undefined ? { experience:     String(experience).trim()                  } : {}),
      ...(education      !== undefined ? { education:      String(education).trim()                   } : {}),
      ...(aiScore        !== undefined ? { aiScore:        Number(aiScore)                            } : {}),
      ...(aiSummary      !== undefined ? { aiSummary:      String(aiSummary).trim()                   } : {}),
      ...(strengths      !== undefined ? { strengths:      Array.isArray(strengths) ? strengths.map(String) : [] } : {}),
      ...(weaknesses     !== undefined ? { weaknesses:     Array.isArray(weaknesses) ? weaknesses.map(String) : [] } : {}),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(status         !== undefined ? { status:         status as any                              } : {}),
      ...(interviewNotes !== undefined ? { interviewNotes: String(interviewNotes)                     } : {}),
      ...(starRating     !== undefined ? { starRating:     Number(starRating)                         } : {}),
    },
  })

  return ok(toCandidate(candidate))
}, HR)

export const DELETE = withAuth(async (_req: NextRequest, _session, params) => {
  const id = params?.id
  if (!id) return err('Missing candidate id', 400)

  const exists = await prisma.candidate.findUnique({ where: { id }, select: { id: true } })
  if (!exists) return err('Candidate not found', 404)

  await prisma.candidate.delete({ where: { id } })
  return noContent()
}, ADMIN)
