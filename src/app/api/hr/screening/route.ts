import { NextRequest } from 'next/server'
import { withAuth } from '@/lib/auth-guard'
import { created, err } from '@/lib/api-response'
import { prisma } from '@/lib/prisma'
import { anthropic } from '@/lib/anthropic'
import type { UserRole } from '@/types'

const HR: UserRole[] = ['hr_operator', 'admin']

interface ExtractedCV {
  name?:       string
  email?:      string
  phone?:      string
  skills?:     string[]
  experience?: string
  education?:  string
  aiScore?:    number
  aiSummary?:  string
  strengths?:  string[]
  weaknesses?: string[]
}

function parseJSON(raw: string): ExtractedCV {
  const trimmed = raw.trim()
  try {
    return JSON.parse(trimmed)
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/)
    if (match) {
      try { return JSON.parse(match[0]) } catch { /* fall through */ }
    }
    return {}
  }
}

export const POST = withAuth(async (req: NextRequest) => {
  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return err('Expected multipart/form-data body')
  }

  const file  = form.get('file')  as File   | null
  const jobId = form.get('jobId') as string | null

  if (!file)  return err('No file provided')
  if (!jobId) return err('jobId is required')
  if (!file.name.toLowerCase().endsWith('.pdf')) return err('Only PDF files are supported')
  if (file.size > 10 * 1024 * 1024) return err('File too large — max 10 MB')

  const job = await prisma.job.findUnique({ where: { id: jobId } })
  if (!job) return err('Job not found', 404)

  // Convert PDF to base64 for Claude's document API
  const buffer = await file.arrayBuffer()
  const base64 = Buffer.from(buffer).toString('base64')

  // Build a compact job requirements string
  const skillsLine = job.requiredSkills.length
    ? `Required skills: ${job.requiredSkills.join(', ')}.`
    : ''

  const prompt = `You are an expert HR recruiter. Read this CV/resume and:
1. Extract the candidate's basic information.
2. Score them (0-100) specifically for: "${job.title}" in ${job.department}. ${skillsLine}

Reply with ONLY valid JSON — no markdown, no commentary:
{
  "name": "Full Name",
  "email": "email@example.com",
  "phone": "+601234567890",
  "skills": ["skill1","skill2"],
  "experience": "1-2 sentence summary of work history",
  "education": "Highest qualification e.g. B.Sc. Computer Science, MIT",
  "aiScore": 75,
  "aiSummary": "2-3 sentence overall fit assessment for this role",
  "strengths": ["strength1","strength2","strength3"],
  "weaknesses": ["gap1","gap2"]
}

Scoring guide — 80-100: strong match, 50-79: moderate, 0-49: weak.
Base score on: skill overlap, relevant experience, education fit.`

  let extracted: ExtractedCV = {}
  try {
    const message = await anthropic.messages.create({
      model:      'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{
        role:    'user',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        content: ([
          {
            type:   'document',
            source: { type: 'base64', media_type: 'application/pdf', data: base64 },
          },
          { type: 'text', text: prompt },
        ] as any),
      }],
    })
    const rawText = message.content[0].type === 'text' ? message.content[0].text : ''
    extracted = parseJSON(rawText)
  } catch (aiErr: unknown) {
    const msg = aiErr instanceof Error ? aiErr.message : String(aiErr)
    return err(`AI screening failed: ${msg}`, 502)
  }

  // Sanitise extracted values before writing to DB
  const score = Math.min(100, Math.max(0, Math.round(Number(extracted.aiScore ?? 50) || 50)))

  const candidate = await prisma.candidate.create({
    data: {
      name:       String(extracted.name       || file.name.replace(/\.pdf$/i, '')).trim(),
      email:      String(extracted.email      || 'unknown@example.com').trim(),
      phone:      String(extracted.phone      || '').trim(),
      skills:     Array.isArray(extracted.skills)     ? extracted.skills.map(String)     : [],
      experience: String(extracted.experience || '').trim(),
      education:  String(extracted.education  || '').trim(),
      aiScore:    score,
      aiSummary:  String(extracted.aiSummary  || '').trim(),
      strengths:  Array.isArray(extracted.strengths)  ? extracted.strengths.map(String)  : [],
      weaknesses: Array.isArray(extracted.weaknesses) ? extracted.weaknesses.map(String) : [],
      status:     'new',
      jobId,
    },
  })

  return created({
    id:             candidate.id,
    name:           candidate.name,
    email:          candidate.email,
    phone:          candidate.phone,
    skills:         candidate.skills,
    experience:     candidate.experience,
    education:      candidate.education,
    aiScore:        candidate.aiScore,
    aiSummary:      candidate.aiSummary,
    strengths:      candidate.strengths,
    weaknesses:     candidate.weaknesses,
    status:         String(candidate.status),
    jobId:          candidate.jobId,
    uploadedAt:     candidate.uploadedAt.toISOString(),
    interviewNotes: undefined,
    starRating:     undefined,
  })
}, HR)
