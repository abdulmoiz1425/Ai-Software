/* ─── RBAC ─── */
export type UserRole = 'hr_operator' | 'sales_operator' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
}

/* ─── HR / Candidates ─── */
export type CandidateStatus =
  | 'new'
  | 'reviewed'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'rejected'
  | 'hired'

export interface Candidate {
  id: string
  name: string
  email: string
  phone: string
  skills: string[]
  experience: string
  education: string
  aiScore: number          // 0-100
  aiSummary: string
  strengths: string[]
  weaknesses: string[]
  status: CandidateStatus
  jobId: string
  uploadedAt: string
  interviewNotes?: string
  starRating?: number       // 1-5
}

export interface Job {
  id: string
  title: string
  department: string
  description: string
  requiredSkills: string[]
  status: 'open' | 'closed' | 'paused'
  candidateCount: number
  createdAt: string
}

/* ─── Sales / Leads ─── */
export type LeadStage = 'new_lead' | 'contacted' | 'qualified' | 'converted'
export type LeadPriority = 'high' | 'medium' | 'low'
export type EmailStatus = 'not_sent' | 'draft_ready' | 'sent' | 'opened' | 'replied'

export interface Lead {
  id: string
  companyName: string
  contactPerson: string
  industry: string
  aiScore: number
  urgencyScore: number
  budgetPotential: string
  industryFit: number
  priority: LeadPriority
  stage: LeadStage
  lastActivity: string
  assignedRep: string
  emailStatus: EmailStatus
  nextAction?: string
  interactionHistory: Interaction[]
}

export interface Interaction {
  id: string
  type: 'email' | 'call' | 'meeting' | 'note'
  description: string
  timestamp: string
}

export interface EmailTemplate {
  id: string
  name: string
  subject: string
  body: string
  type: 'intro' | 'followup' | 'proposal' | 'meeting' | 'thankyou'
}

/* ─── Notifications ─── */
export type NotificationType =
  | 'cv_scored'
  | 'lead_stage_changed'
  | 'email_sent'
  | 'team_action'
  | 'system_warning'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  isRead: boolean
  timestamp: string
  targetRole: UserRole | 'all'
}

/* ─── Analytics ─── */
export interface DashboardStats {
  totalCVsScreened: number
  activeJobs: number
  totalLeads: number
  conversionRate: number
  weeklyTrend: {
    cvs: number
    leads: number
    conversion: number
  }
}

/* ─── Admin ─── */
export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'EXPORT' | 'VIEW'
export type AuditModule = 'Candidates' | 'Leads' | 'Jobs' | 'Email' | 'Settings' | 'System' | 'Analytics' | 'Auth'

export interface AuditEntry {
  id: string
  timestamp: string
  userName: string
  userRole: UserRole
  action: AuditAction
  module: AuditModule
  target: string
  details: string
  ip: string
}

