import { Candidate, Job, Lead, Notification, EmailTemplate, AuditEntry } from '@/types'

/* ─── Dashboard Stats ─── */
export const DASHBOARD_STATS = {
  totalCVsScreened: 1284,
  activeJobs: 7,
  totalLeads: 342,
  conversionRate: 23.4,
  weeklyTrend: { cvs: 12.5, cvsUp: true, leads: 8.3, leadsUp: true, conversion: 1.2, conversionUp: false },
}

/* ─── Screening Volume (last 7 days) ─── */
export const SCREENING_VOLUME = [
  { day: 'Mon', uploaded: 45, scored: 42 },
  { day: 'Tue', uploaded: 72, scored: 69 },
  { day: 'Wed', uploaded: 38, scored: 35 },
  { day: 'Thu', uploaded: 91, scored: 88 },
  { day: 'Fri', uploaded: 63, scored: 60 },
  { day: 'Sat', uploaded: 27, scored: 25 },
  { day: 'Sun', uploaded: 19, scored: 18 },
]

/* ─── Score Distribution ─── */
export const SCORE_DISTRIBUTION = [
  { range: '80–100%', label: 'High Match',   count: 312, pct: 24, color: '#10b981' },
  { range: '50–79%',  label: 'Medium Match', count: 589, pct: 46, color: '#f59e0b' },
  { range: '0–49%',   label: 'Low Match',    count: 383, pct: 30, color: '#ef4444' },
]

/* ─── Lead Pipeline Funnel ─── */
export const LEAD_PIPELINE = [
  { stage: 'New Lead',  count: 142, color: '#6366f1' },
  { stage: 'Contacted', count: 98,  color: '#818cf8' },
  { stage: 'Qualified', count: 67,  color: '#f59e0b' },
  { stage: 'Converted', count: 35,  color: '#10b981' },
]

/* ─── Time Efficiency (hours/week) ─── */
export const TIME_EFFICIENCY = [
  { week: 'Week 1', manual: 40, ai: 8 },
  { week: 'Week 2', manual: 40, ai: 6 },
  { week: 'Week 3', manual: 40, ai: 7 },
  { week: 'Week 4', manual: 40, ai: 5 },
]

/* ─── Jobs ─── */
export const MOCK_JOBS: Job[] = [
  { id: 'j1', title: 'Senior Full-Stack Developer', department: 'Engineering',   description: 'Build scalable web apps', requiredSkills: ['React','Node.js','TypeScript'], status: 'open',   candidateCount: 42, createdAt: '2026-06-01' },
  { id: 'j2', title: 'UI/UX Designer',             department: 'Design',        description: 'Design user experiences',  requiredSkills: ['Figma','Tailwind','Prototyping'],  status: 'open',   candidateCount: 28, createdAt: '2026-06-02' },
  { id: 'j3', title: 'Data Analyst',                department: 'Data',          description: 'Analyze business data',    requiredSkills: ['Python','SQL','Tableau'],          status: 'open',   candidateCount: 19, createdAt: '2026-06-03' },
  { id: 'j4', title: 'Product Manager',             department: 'Product',       description: 'Drive product strategy',   requiredSkills: ['Roadmap','Agile','Stakeholders'],  status: 'open',   candidateCount: 15, createdAt: '2026-06-04' },
  { id: 'j5', title: 'Backend Engineer',            department: 'Engineering',   description: 'Build APIs and services',  requiredSkills: ['Python','FastAPI','PostgreSQL'],   status: 'open',   candidateCount: 31, createdAt: '2026-06-05' },
  { id: 'j6', title: 'DevOps Engineer',             department: 'Infrastructure',description: 'Manage CI/CD pipelines',   requiredSkills: ['Docker','Kubernetes','AWS'],        status: 'paused', candidateCount: 8,  createdAt: '2026-05-28' },
  { id: 'j7', title: 'Mobile Developer',            department: 'Engineering',   description: 'Build React Native apps',  requiredSkills: ['React Native','TypeScript','iOS'], status: 'open',   candidateCount: 22, createdAt: '2026-06-06' },
]

/* ─── Candidates ─── */
export const MOCK_CANDIDATES: Candidate[] = [
  { id: 'c1', name: 'Ahmad Rizal',      email: 'ahmad@mail.com',   phone: '+60-11-2345 6789', skills: ['React','TypeScript','Node.js','PostgreSQL'],  experience: '5 years full-stack', education: 'B.Sc Computer Science, UTM',  aiScore: 91, aiSummary: 'Excellent match — strong alignment with all core requirements.', strengths: ['Strong React expertise','API design','Team collaboration'], weaknesses: ['Limited DevOps exposure'],               status: 'shortlisted',        jobId: 'j1', uploadedAt: '2026-06-07', starRating: 5 },
  { id: 'c2', name: 'Maya Sari',        email: 'maya@mail.com',    phone: '+60-12-3456 7890', skills: ['Figma','Adobe XD','Tailwind','Prototyping'],   experience: '3 years UX design',   education: 'Diploma Multimedia Design, UITM', aiScore: 78, aiSummary: 'Good match — meets most design requirements.', strengths: ['Creative portfolio','User research skills'], weaknesses: ['No motion design experience'],           status: 'reviewed',           jobId: 'j2', uploadedAt: '2026-06-07', starRating: 4 },
  { id: 'c3', name: 'Kevin Lim',        email: 'kevin@mail.com',   phone: '+60-16-4567 8901', skills: ['Python','SQL','Excel'],                         experience: '1 year intern',       education: 'B.Sc Statistics, UM',              aiScore: 45, aiSummary: 'Below threshold — limited experience for mid-senior role.', strengths: ['Statistical foundation'], weaknesses: ['No Tableau/Power BI','Limited SQL depth'],  status: 'new',                jobId: 'j3', uploadedAt: '2026-06-08' },
  { id: 'c4', name: 'Nurul Ain',        email: 'nurul@mail.com',   phone: '+60-17-5678 9012', skills: ['Product Roadmap','Agile','JIRA','Stakeholder Mgmt'], experience: '4 years PM',  education: 'MBA, UKM',                         aiScore: 85, aiSummary: 'Strong match — excellent PM background with proven delivery.', strengths: ['Stakeholder management','Agile certified'], weaknesses: ['No B2B SaaS experience'],               status: 'interview_scheduled',jobId: 'j4', uploadedAt: '2026-06-06', starRating: 4 },
  { id: 'c5', name: 'Reza Pratama',     email: 'reza@mail.com',    phone: '+60-18-6789 0123', skills: ['Python','FastAPI','PostgreSQL','Docker'],       experience: '3 years backend',     education: 'B.Sc Software Eng, UTP',           aiScore: 62, aiSummary: 'Moderate match — solid backend skills but lacks cloud experience.', strengths: ['FastAPI expertise','Database design'], weaknesses: ['No AWS/GCP','Limited microservices'], status: 'reviewed', jobId: 'j5', uploadedAt: '2026-06-06' },
  { id: 'c6', name: 'Farah Ismail',     email: 'farah@mail.com',   phone: '+60-19-7890 1234', skills: ['React','Vue.js','TypeScript','GraphQL'],        experience: '4 years frontend',    education: 'B.Sc IT, UPM',                     aiScore: 88, aiSummary: 'Excellent match — diverse frontend skills and modern stack proficiency.', strengths: ['React + Vue dual expertise','GraphQL'], weaknesses: ['Limited testing experience'],           status: 'shortlisted',        jobId: 'j1', uploadedAt: '2026-06-05', starRating: 5 },
  { id: 'c7', name: 'Amir Hassan',      email: 'amir@mail.com',    phone: '+60-14-8901 2345', skills: ['Python','TensorFlow','Pandas','SQL'],           experience: '2 years data science', education: 'M.Sc Data Science, UM',            aiScore: 73, aiSummary: 'Good match — strong Python and ML skills, needs more BI tool exposure.', strengths: ['ML experience','Python proficiency'], weaknesses: ['No Tableau experience'],                status: 'reviewed',           jobId: 'j3', uploadedAt: '2026-06-05' },
  { id: 'c8', name: 'Priya Nair',       email: 'priya@mail.com',   phone: '+60-13-9012 3456', skills: ['Kubernetes','Docker','AWS','Terraform'],        experience: '5 years DevOps',      education: 'B.Eng Computer Eng, USM',          aiScore: 94, aiSummary: 'Outstanding match — top-tier DevOps skills with cloud expertise.', strengths: ['Full cloud stack','IaC expert'], weaknesses: ['None identified'],                       status: 'hired',              jobId: 'j6', uploadedAt: '2026-06-04', starRating: 5 },
  { id: 'c9', name: 'Daniel Tan',       email: 'daniel@mail.com',  phone: '+60-11-0123 4567', skills: ['React Native','TypeScript','Firebase'],         experience: '3 years mobile',      education: 'Diploma CS, Sunway College',        aiScore: 69, aiSummary: 'Moderate match — good React Native base, limited native module experience.', strengths: ['Cross-platform apps','Firebase'], weaknesses: ['No native iOS/Android modules'],        status: 'new',                jobId: 'j7', uploadedAt: '2026-06-08' },
  { id: 'c10',name: 'Siti Rohani',      email: 'siti@mail.com',    phone: '+60-12-1234 5678', skills: ['Figma','Sketch','CSS','User Research'],         experience: '6 years UX',          education: 'B.A Visual Communication, MMU',    aiScore: 82, aiSummary: 'Strong match — senior UX profile with excellent research methodology.', strengths: ['Research methodology','Pixel-perfect Figma'], weaknesses: ['No motion/animation work'],            status: 'shortlisted',        jobId: 'j2', uploadedAt: '2026-06-04', starRating: 4 },
]

/* ─── Leads ─── */
export const MOCK_LEADS: Lead[] = [
  { id: 'l1', companyName: 'TechCorp Sdn Bhd',    contactPerson: 'Azlan Yusof',     industry: 'Technology',  aiScore: 88, urgencyScore: 9, budgetPotential: 'RM 500K+', industryFit: 95, priority: 'high',   stage: 'qualified',  lastActivity: '2026-06-07', assignedRep: 'Raj Kumar',   emailStatus: 'sent',       nextAction: 'Schedule product demo', interactionHistory: [{ id: 'i1', type: 'email', description: 'Sent intro email', timestamp: '2026-06-01' }, { id: 'i2', type: 'call', description: 'Discovery call — strong interest', timestamp: '2026-06-05' }] },
  { id: 'l2', companyName: 'RetailMax Group',       contactPerson: 'Linda Chong',     industry: 'Retail',      aiScore: 72, urgencyScore: 6, budgetPotential: 'RM 200K',  industryFit: 70, priority: 'medium', stage: 'contacted',  lastActivity: '2026-06-06', assignedRep: 'Mei Ling',    emailStatus: 'opened',     nextAction: 'Follow-up on proposal',  interactionHistory: [{ id: 'i3', type: 'email', description: 'Proposal sent', timestamp: '2026-06-03' }] },
  { id: 'l3', companyName: 'FinServe Asia',         contactPerson: 'Karim Abdullah',  industry: 'Finance',     aiScore: 91, urgencyScore: 10,budgetPotential: 'RM 1M+',   industryFit: 92, priority: 'high',   stage: 'qualified',  lastActivity: '2026-06-08', assignedRep: 'Raj Kumar',   emailStatus: 'replied',    nextAction: 'Send contract draft',    interactionHistory: [{ id: 'i4', type: 'meeting', description: 'In-person demo — loved the product', timestamp: '2026-06-06' }] },
  { id: 'l4', companyName: 'GreenLogix',            contactPerson: 'Ben Ooi',         industry: 'Logistics',   aiScore: 55, urgencyScore: 4, budgetPotential: 'RM 80K',   industryFit: 55, priority: 'low',    stage: 'new_lead',   lastActivity: '2026-06-04', assignedRep: 'Mei Ling',    emailStatus: 'not_sent',   nextAction: 'Send intro email',       interactionHistory: [] },
  { id: 'l5', companyName: 'MediCare Solutions',    contactPerson: 'Dr. Siti Omar',   industry: 'Healthcare',  aiScore: 79, urgencyScore: 7, budgetPotential: 'RM 300K',  industryFit: 78, priority: 'medium', stage: 'contacted',  lastActivity: '2026-06-07', assignedRep: 'Raj Kumar',   emailStatus: 'sent',       nextAction: 'Schedule follow-up call',interactionHistory: [{ id: 'i5', type: 'email', description: 'Intro email sent', timestamp: '2026-06-05' }] },
  { id: 'l6', companyName: 'EduTech Malaysia',      contactPerson: 'Prof. Rashid',    industry: 'Education',   aiScore: 66, urgencyScore: 5, budgetPotential: 'RM 150K',  industryFit: 63, priority: 'medium', stage: 'new_lead',   lastActivity: '2026-06-03', assignedRep: 'Mei Ling',    emailStatus: 'not_sent',   nextAction: 'Research company needs', interactionHistory: [] },
  { id: 'l7', companyName: 'AutoFleet Systems',     contactPerson: 'James Wong',      industry: 'Automotive',  aiScore: 83, urgencyScore: 8, budgetPotential: 'RM 400K',  industryFit: 80, priority: 'high',   stage: 'contacted',  lastActivity: '2026-06-08', assignedRep: 'Raj Kumar',   emailStatus: 'draft_ready',nextAction: 'Review and send proposal',interactionHistory: [{ id: 'i6', type: 'call', description: 'Initial discovery call', timestamp: '2026-06-07' }] },
  { id: 'l8', companyName: 'PropNest Realty',       contactPerson: 'Anita Sharma',    industry: 'Real Estate', aiScore: 48, urgencyScore: 3, budgetPotential: 'RM 60K',   industryFit: 45, priority: 'low',    stage: 'new_lead',   lastActivity: '2026-06-02', assignedRep: 'Mei Ling',    emailStatus: 'not_sent',   nextAction: 'Qualify budget & needs', interactionHistory: [] },
  { id: 'l9', companyName: 'CyberShield Corp',      contactPerson: 'Hafiz Ramli',     industry: 'Cybersecurity',aiScore: 95,urgencyScore: 10,budgetPotential: 'RM 2M+',   industryFit: 98, priority: 'high',   stage: 'converted',  lastActivity: '2026-06-07', assignedRep: 'Raj Kumar',   emailStatus: 'replied',    nextAction: 'Onboarding kickoff',     interactionHistory: [{ id: 'i7', type: 'meeting', description: 'Contract signed!', timestamp: '2026-06-06' }] },
  { id: 'l10',companyName: 'FoodieHub Sdn Bhd',     contactPerson: 'Nurul Huda',      industry: 'F&B',         aiScore: 61, urgencyScore: 5, budgetPotential: 'RM 120K',  industryFit: 58, priority: 'medium', stage: 'contacted',  lastActivity: '2026-06-05', assignedRep: 'Mei Ling',    emailStatus: 'sent',       nextAction: 'Follow-up after 3 days', interactionHistory: [{ id: 'i8', type: 'email', description: 'Sent product overview deck', timestamp: '2026-06-04' }] },
]

/* ─── Notifications ─── */
export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'cv_scored',          title: 'New CV Scored',         message: 'Ahmad Rizal — 91% match for Senior Developer',     isRead: false, timestamp: '2026-06-08T09:30:00', targetRole: 'hr_operator' },
  { id: 'n2', type: 'lead_stage_changed', title: 'Lead Stage Updated',    message: 'CyberShield Corp moved to Converted',              isRead: false, timestamp: '2026-06-08T08:15:00', targetRole: 'sales_operator' },
  { id: 'n3', type: 'email_sent',         title: 'Follow-up Email Sent',  message: 'Proposal sent to MediCare Solutions',               isRead: false, timestamp: '2026-06-07T16:45:00', targetRole: 'sales_operator' },
  { id: 'n4', type: 'cv_scored',          title: 'Batch Upload Complete',  message: '24 CVs processed for UI/UX Designer role',          isRead: false, timestamp: '2026-06-07T14:20:00', targetRole: 'hr_operator' },
  { id: 'n5', type: 'team_action',        title: 'Interview Scheduled',   message: 'Nurul Ain — interview set for Jun 12 at 10am',      isRead: false, timestamp: '2026-06-07T11:00:00', targetRole: 'all' },
  { id: 'n6', type: 'lead_stage_changed', title: 'Lead Qualified',        message: 'TechCorp Sdn Bhd moved to Qualified stage',         isRead: true,  timestamp: '2026-06-06T15:30:00', targetRole: 'sales_operator' },
  { id: 'n7', type: 'cv_scored',          title: 'High Match Found',      message: 'Priya Nair — 94% match for DevOps Engineer',        isRead: true,  timestamp: '2026-06-05T10:00:00', targetRole: 'hr_operator' },
  { id: 'n8', type: 'system_warning',     title: 'API Rate Limit',        message: 'Gemini API at 80% daily quota — failover on standby',isRead: true,  timestamp: '2026-06-05T08:00:00', targetRole: 'admin' },
]

/* ─── Email Templates ─── */
export const EMAIL_TEMPLATES: EmailTemplate[] = [
  { id: 'et1', name: 'Sales Introduction',    type: 'intro',    subject: 'Introducing AI Workspace — Built for {{industry}}',     body: 'Hi {{name}},\n\nI came across {{company}} and was impressed by your work in the {{industry}} space...' },
  { id: 'et2', name: 'Follow-up Reminder',    type: 'followup', subject: 'Quick Follow-Up — {{company}}',                         body: 'Hi {{name}},\n\nJust circling back on my previous email regarding our AI platform...' },
  { id: 'et3', name: 'Proposal Submission',   type: 'proposal', subject: 'Proposal for {{company}} — AI Recruitment Platform',   body: 'Hi {{name}},\n\nPlease find attached our tailored proposal for {{company}}...' },
  { id: 'et4', name: 'Meeting Request',       type: 'meeting',  subject: 'Quick Chat — 15 min this week?',                       body: 'Hi {{name}},\n\nWould you be open for a quick 15-minute demo call this week?...' },
  { id: 'et5', name: 'Thank You — Post Demo', type: 'thankyou', subject: 'Great speaking with you, {{name}}!',                   body: 'Hi {{name}},\n\nThank you so much for your time today. It was great learning about {{company}}...' },
]

/* ─── Recent activity (for dashboard) ─── */
export const RECENT_CANDIDATES = MOCK_CANDIDATES.slice(0, 5)
export const RECENT_LEADS      = MOCK_LEADS.slice(0, 5)

/* ─── Analytics: Avg AI Score by Job ─── */
export const AVG_SCORE_BY_JOB = [
  { job: 'Product Manager',   avgScore: 85, candidates: 15 },
  { job: 'DevOps Engineer',   avgScore: 82, candidates: 8  },
  { job: 'Sr. Full-Stack Dev',avgScore: 76, candidates: 42 },
  { job: 'Mobile Developer',  avgScore: 73, candidates: 22 },
  { job: 'UI/UX Designer',    avgScore: 71, candidates: 28 },
  { job: 'Backend Engineer',  avgScore: 65, candidates: 31 },
  { job: 'Data Analyst',      avgScore: 59, candidates: 19 },
]

/* ─── Analytics: Follow-up Response Rate ─── */
export const FOLLOW_UP_RATES = [
  { week: 'Week 1', sent: 45, opened: 28, replied: 12 },
  { week: 'Week 2', sent: 52, opened: 35, replied: 18 },
  { week: 'Week 3', sent: 38, opened: 22, replied: 9  },
  { week: 'Week 4', sent: 61, opened: 42, replied: 24 },
]

/* ─── Analytics: Top Industries by Lead Score ─── */
export const TOP_INDUSTRIES = [
  { industry: 'Cybersecurity', avgScore: 95, leads: 3  },
  { industry: 'Technology',    avgScore: 88, leads: 5  },
  { industry: 'Finance',       avgScore: 84, leads: 4  },
  { industry: 'Automotive',    avgScore: 83, leads: 2  },
  { industry: 'Healthcare',    avgScore: 79, leads: 3  },
  { industry: 'Retail',        avgScore: 72, leads: 4  },
  { industry: 'Education',     avgScore: 66, leads: 2  },
  { industry: 'F&B',           avgScore: 61, leads: 3  },
  { industry: 'Logistics',     avgScore: 55, leads: 2  },
  { industry: 'Real Estate',   avgScore: 48, leads: 2  },
]

/* ─── Analytics: Conversion trend (last 4 weeks) ─── */
export const CONVERSION_TREND = [
  { week: 'Week 1', rate: 18.2, qualified: 14, converted: 8  },
  { week: 'Week 2', rate: 21.5, qualified: 19, converted: 11 },
  { week: 'Week 3', rate: 19.8, qualified: 16, converted: 9  },
  { week: 'Week 4', rate: 23.4, qualified: 22, converted: 14 },
]

/* ─── Analytics: Period multipliers for date range filter ─── */
export const PERIOD_MULTIPLIERS: Record<string, number> = { '7d': 1, '30d': 4.3, '90d': 13 }

/* ─── Audit Trail ─── */
export const MOCK_AUDIT: AuditEntry[] = [
  { id: 'a1',  timestamp: '2026-06-08T09:30:00', userName: 'Abdul Rahman',  userRole: 'admin',          action: 'UPDATE', module: 'Candidates', target: 'Ahmad Rizal',        details: 'Status changed: New → Shortlisted',          ip: '192.168.1.10' },
  { id: 'a2',  timestamp: '2026-06-08T09:15:00', userName: 'Sarah Ahmad',   userRole: 'hr_operator',    action: 'CREATE', module: 'Candidates', target: '24 CVs uploaded',    details: 'Batch upload — UI/UX Designer role',          ip: '192.168.1.22' },
  { id: 'a3',  timestamp: '2026-06-08T08:45:00', userName: 'Raj Kumar',     userRole: 'sales_operator', action: 'UPDATE', module: 'Leads',      target: 'CyberShield Corp',   details: 'Stage changed: Qualified → Converted',        ip: '192.168.1.31' },
  { id: 'a4',  timestamp: '2026-06-08T08:20:00', userName: 'Abdul Rahman',  userRole: 'admin',          action: 'LOGIN',  module: 'Auth',       target: 'admin@company.com',  details: 'Login successful — Chrome/macOS',             ip: '192.168.1.10' },
  { id: 'a5',  timestamp: '2026-06-07T16:45:00', userName: 'Raj Kumar',     userRole: 'sales_operator', action: 'CREATE', module: 'Email',      target: 'MediCare Solutions', details: 'Follow-up email sent — Proposal template',    ip: '192.168.1.31' },
  { id: 'a6',  timestamp: '2026-06-07T15:30:00', userName: 'Sarah Ahmad',   userRole: 'hr_operator',    action: 'UPDATE', module: 'Candidates', target: 'Nurul Ain',          details: 'Interview note added · Rating: ★★★★',         ip: '192.168.1.22' },
  { id: 'a7',  timestamp: '2026-06-07T14:10:00', userName: 'Mei Ling',      userRole: 'sales_operator', action: 'UPDATE', module: 'Leads',      target: 'RetailMax Group',    details: 'Stage changed: New Lead → Contacted',         ip: '192.168.1.45' },
  { id: 'a8',  timestamp: '2026-06-07T11:05:00', userName: 'Sarah Ahmad',   userRole: 'hr_operator',    action: 'UPDATE', module: 'Candidates', target: 'Nurul Ain',          details: 'Status changed: Reviewed → Interview Scheduled', ip: '192.168.1.22' },
  { id: 'a9',  timestamp: '2026-06-06T17:00:00', userName: 'Abdul Rahman',  userRole: 'admin',          action: 'EXPORT', module: 'Analytics',  target: 'candidates_report',  details: 'CSV export — 10 candidates (all roles)',      ip: '192.168.1.10' },
  { id: 'a10', timestamp: '2026-06-06T15:30:00', userName: 'Raj Kumar',     userRole: 'sales_operator', action: 'UPDATE', module: 'Leads',      target: 'TechCorp Sdn Bhd',   details: 'Stage changed: Contacted → Qualified',        ip: '192.168.1.31' },
  { id: 'a11', timestamp: '2026-06-06T14:00:00', userName: 'Abdul Rahman',  userRole: 'admin',          action: 'CREATE', module: 'Jobs',       target: 'Mobile Developer',   details: 'New job position created — Engineering dept', ip: '192.168.1.10' },
  { id: 'a12', timestamp: '2026-06-06T11:20:00', userName: 'Nurul Hana',    userRole: 'hr_operator',    action: 'UPDATE', module: 'Candidates', target: 'Priya Nair',         details: 'Status changed: Shortlisted → Hired',         ip: '192.168.1.33' },
  { id: 'a13', timestamp: '2026-06-05T16:00:00', userName: 'Mei Ling',      userRole: 'sales_operator', action: 'CREATE', module: 'Email',      target: 'FoodieHub Sdn Bhd',  details: 'Intro email sent — Sales Introduction template',ip: '192.168.1.45' },
  { id: 'a14', timestamp: '2026-06-05T10:30:00', userName: 'Sarah Ahmad',   userRole: 'hr_operator',    action: 'VIEW',   module: 'Analytics',  target: 'HR Dashboard',       details: 'Viewed HR analytics — 30-day range',          ip: '192.168.1.22' },
  { id: 'a15', timestamp: '2026-06-05T09:00:00', userName: 'Abdul Rahman',  userRole: 'admin',          action: 'UPDATE', module: 'Settings',   target: 'System Config',      details: 'API failover threshold updated: 80% → 85%',   ip: '192.168.1.10' },
  { id: 'a16', timestamp: '2026-06-04T17:30:00', userName: 'Raj Kumar',     userRole: 'sales_operator', action: 'LOGOUT', module: 'Auth',       target: 'raj@company.com',    details: 'Session ended after 4h 12m',                  ip: '192.168.1.31' },
  { id: 'a17', timestamp: '2026-06-04T14:00:00', userName: 'Nurul Hana',    userRole: 'hr_operator',    action: 'DELETE', module: 'Candidates', target: 'Duplicate entry',    details: 'Duplicate candidate removed — flagged by AI', ip: '192.168.1.33' },
  { id: 'a18', timestamp: '2026-06-04T10:00:00', userName: 'Abdul Rahman',  userRole: 'admin',          action: 'CREATE', module: 'Settings',   target: 'James Park',         details: 'New team member invited — sales_operator role',ip: '192.168.1.10' },
  { id: 'a19', timestamp: '2026-06-03T15:00:00', userName: 'Mei Ling',      userRole: 'sales_operator', action: 'EXPORT', module: 'Analytics',  target: 'leads_report',       details: 'CSV export — 10 leads (sales division)',      ip: '192.168.1.45' },
  { id: 'a20', timestamp: '2026-06-03T09:00:00', userName: 'Sarah Ahmad',   userRole: 'hr_operator',    action: 'LOGIN',  module: 'Auth',       target: 'sarah@company.com',  details: 'Login successful — Firefox/Windows',           ip: '192.168.1.22' },
]
