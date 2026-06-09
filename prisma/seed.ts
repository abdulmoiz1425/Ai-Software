import 'dotenv/config'
import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma  = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Seeding database...')

  // ─── Users ─────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('password123', 12)

  await prisma.user.upsert({
    where:  { email: 'admin@company.com' },
    update: {},
    create: { name: 'Abdul Rahman', email: 'admin@company.com',  passwordHash, role: 'admin',          avatar: 'AR' },
  })
  await prisma.user.upsert({
    where:  { email: 'sarah@company.com' },
    update: {},
    create: { name: 'Sarah Ahmad',  email: 'sarah@company.com',  passwordHash, role: 'hr_operator',    avatar: 'SA' },
  })
  await prisma.user.upsert({
    where:  { email: 'james@company.com' },
    update: {},
    create: { name: 'James Park',   email: 'james@company.com',  passwordHash, role: 'sales_operator', avatar: 'JP' },
  })

  console.log('  ✓ Users seeded')

  // ─── Jobs ───────────────────────────────────────────────
  const jobs = await Promise.all([
    prisma.job.upsert({ where: { id: 'j1' }, update: {}, create: { id: 'j1', title: 'Senior Full-Stack Developer', department: 'Engineering',    description: 'Build scalable web apps',    requiredSkills: ['React','Node.js','TypeScript'],   status: 'open',   createdAt: new Date('2026-06-01') } }),
    prisma.job.upsert({ where: { id: 'j2' }, update: {}, create: { id: 'j2', title: 'UI/UX Designer',             department: 'Design',          description: 'Design user experiences',    requiredSkills: ['Figma','Tailwind','Prototyping'],  status: 'open',   createdAt: new Date('2026-06-02') } }),
    prisma.job.upsert({ where: { id: 'j3' }, update: {}, create: { id: 'j3', title: 'Data Analyst',               department: 'Data',            description: 'Analyze business data',      requiredSkills: ['Python','SQL','Tableau'],          status: 'open',   createdAt: new Date('2026-06-03') } }),
    prisma.job.upsert({ where: { id: 'j4' }, update: {}, create: { id: 'j4', title: 'Product Manager',            department: 'Product',         description: 'Drive product strategy',     requiredSkills: ['Roadmap','Agile','Stakeholders'],  status: 'open',   createdAt: new Date('2026-06-04') } }),
    prisma.job.upsert({ where: { id: 'j5' }, update: {}, create: { id: 'j5', title: 'Backend Engineer',           department: 'Engineering',     description: 'Build APIs and services',    requiredSkills: ['Python','FastAPI','PostgreSQL'],   status: 'open',   createdAt: new Date('2026-06-05') } }),
    prisma.job.upsert({ where: { id: 'j6' }, update: {}, create: { id: 'j6', title: 'DevOps Engineer',            department: 'Infrastructure',  description: 'Manage CI/CD pipelines',     requiredSkills: ['Docker','Kubernetes','AWS'],        status: 'paused', createdAt: new Date('2026-05-28') } }),
    prisma.job.upsert({ where: { id: 'j7' }, update: {}, create: { id: 'j7', title: 'Mobile Developer',           department: 'Engineering',     description: 'Build React Native apps',    requiredSkills: ['React Native','TypeScript','iOS'], status: 'open',   createdAt: new Date('2026-06-06') } }),
  ])

  console.log(`  ✓ ${jobs.length} Jobs seeded`)

  // ─── Candidates ─────────────────────────────────────────
  const candidates = await Promise.all([
    prisma.candidate.upsert({ where: { id: 'c1'  }, update: {}, create: { id: 'c1',  name: 'Ahmad Rizal',  email: 'ahmad@mail.com',  phone: '+60-11-2345 6789', skills: ['React','TypeScript','Node.js','PostgreSQL'],      experience: '5 years full-stack', education: 'B.Sc Computer Science, UTM',       aiScore: 91, aiSummary: 'Excellent match — strong alignment with all core requirements.', strengths: ['Strong React expertise','API design','Team collaboration'], weaknesses: ['Limited DevOps exposure'],           status: 'shortlisted',         jobId: 'j1', uploadedAt: new Date('2026-06-07'), starRating: 5 } }),
    prisma.candidate.upsert({ where: { id: 'c2'  }, update: {}, create: { id: 'c2',  name: 'Maya Sari',    email: 'maya@mail.com',   phone: '+60-12-3456 7890', skills: ['Figma','Adobe XD','Tailwind','Prototyping'],        experience: '3 years UX design',  education: 'Diploma Multimedia Design, UITM',  aiScore: 78, aiSummary: 'Good match — meets most design requirements.',                  strengths: ['Creative portfolio','User research skills'],                weaknesses: ['No motion design experience'],       status: 'reviewed',            jobId: 'j2', uploadedAt: new Date('2026-06-07'), starRating: 4 } }),
    prisma.candidate.upsert({ where: { id: 'c3'  }, update: {}, create: { id: 'c3',  name: 'Kevin Lim',    email: 'kevin@mail.com',  phone: '+60-16-4567 8901', skills: ['Python','SQL','Excel'],                              experience: '1 year intern',      education: 'B.Sc Statistics, UM',              aiScore: 45, aiSummary: 'Below threshold — limited experience for mid-senior role.',      strengths: ['Statistical foundation'],                                   weaknesses: ['No Tableau/Power BI','Limited SQL'], status: 'new',                 jobId: 'j3', uploadedAt: new Date('2026-06-08') } }),
    prisma.candidate.upsert({ where: { id: 'c4'  }, update: {}, create: { id: 'c4',  name: 'Nurul Ain',    email: 'nurul@mail.com',  phone: '+60-17-5678 9012', skills: ['Product Roadmap','Agile','JIRA','Stakeholder Mgmt'], experience: '4 years PM',         education: 'MBA, UKM',                         aiScore: 85, aiSummary: 'Strong match — excellent PM background with proven delivery.',   strengths: ['Stakeholder management','Agile certified'],                 weaknesses: ['No B2B SaaS experience'],            status: 'interview_scheduled', jobId: 'j4', uploadedAt: new Date('2026-06-06'), starRating: 4 } }),
    prisma.candidate.upsert({ where: { id: 'c5'  }, update: {}, create: { id: 'c5',  name: 'Reza Pratama', email: 'reza@mail.com',   phone: '+60-18-6789 0123', skills: ['Python','FastAPI','PostgreSQL','Docker'],             experience: '3 years backend',    education: 'B.Sc Software Eng, UTP',           aiScore: 62, aiSummary: 'Moderate match — solid backend skills but lacks cloud experience.',strengths: ['FastAPI expertise','Database design'],                      weaknesses: ['No AWS/GCP','Limited microservices'],status: 'reviewed',            jobId: 'j5', uploadedAt: new Date('2026-06-06') } }),
    prisma.candidate.upsert({ where: { id: 'c6'  }, update: {}, create: { id: 'c6',  name: 'Farah Ismail', email: 'farah@mail.com',  phone: '+60-19-7890 1234', skills: ['React','Vue.js','TypeScript','GraphQL'],             experience: '4 years frontend',   education: 'B.Sc IT, UPM',                     aiScore: 88, aiSummary: 'Excellent match — diverse frontend skills and modern stack.',    strengths: ['React + Vue dual expertise','GraphQL'],                     weaknesses: ['Limited testing experience'],        status: 'shortlisted',         jobId: 'j1', uploadedAt: new Date('2026-06-05'), starRating: 5 } }),
    prisma.candidate.upsert({ where: { id: 'c7'  }, update: {}, create: { id: 'c7',  name: 'Amir Hassan',  email: 'amir@mail.com',   phone: '+60-14-8901 2345', skills: ['Python','TensorFlow','Pandas','SQL'],                experience: '2 years data science',education: 'M.Sc Data Science, UM',            aiScore: 73, aiSummary: 'Good match — strong Python and ML skills.',                      strengths: ['ML experience','Python proficiency'],                       weaknesses: ['No Tableau experience'],             status: 'reviewed',            jobId: 'j3', uploadedAt: new Date('2026-06-05') } }),
    prisma.candidate.upsert({ where: { id: 'c8'  }, update: {}, create: { id: 'c8',  name: 'Priya Nair',   email: 'priya@mail.com',  phone: '+60-13-9012 3456', skills: ['Kubernetes','Docker','AWS','Terraform'],             experience: '5 years DevOps',     education: 'B.Eng Computer Eng, USM',          aiScore: 94, aiSummary: 'Outstanding match — top-tier DevOps skills with cloud expertise.',strengths: ['Full cloud stack','IaC expert'],                            weaknesses: ['None identified'],                   status: 'hired',               jobId: 'j6', uploadedAt: new Date('2026-06-04'), starRating: 5 } }),
    prisma.candidate.upsert({ where: { id: 'c9'  }, update: {}, create: { id: 'c9',  name: 'Daniel Tan',   email: 'daniel@mail.com', phone: '+60-11-0123 4567', skills: ['React Native','TypeScript','Firebase'],              experience: '3 years mobile',     education: 'Diploma CS, Sunway College',        aiScore: 69, aiSummary: 'Moderate match — good React Native base.',                       strengths: ['Cross-platform apps','Firebase'],                           weaknesses: ['No native iOS/Android modules'],     status: 'new',                 jobId: 'j7', uploadedAt: new Date('2026-06-08') } }),
    prisma.candidate.upsert({ where: { id: 'c10' }, update: {}, create: { id: 'c10', name: 'Siti Rohani',  email: 'siti@mail.com',   phone: '+60-12-1234 5678', skills: ['Figma','Sketch','CSS','User Research'],              experience: '6 years UX',         education: 'B.A Visual Communication, MMU',    aiScore: 82, aiSummary: 'Strong match — senior UX profile with excellent research.',      strengths: ['Research methodology','Pixel-perfect Figma'],               weaknesses: ['No motion/animation work'],           status: 'shortlisted',         jobId: 'j2', uploadedAt: new Date('2026-06-04'), starRating: 4 } }),
  ])

  console.log(`  ✓ ${candidates.length} Candidates seeded`)

  // ─── Leads ──────────────────────────────────────────────
  const leadsData = [
    { id: 'l1',  companyName: 'TechCorp Sdn Bhd',    contactPerson: 'Azlan Yusof',    industry: 'Technology',   aiScore: 88, urgencyScore: 9,  budgetPotential: 'RM 500K+', industryFit: 95, priority: 'high'   as const, stage: 'qualified'  as const, lastActivity: new Date('2026-06-07'), assignedRep: 'Raj Kumar', emailStatus: 'sent'        as const, nextAction: 'Schedule product demo',     interactions: [{ id: 'i1', type: 'email'   as const, description: 'Sent intro email',                  timestamp: new Date('2026-06-01') }, { id: 'i2', type: 'call'    as const, description: 'Discovery call — strong interest',   timestamp: new Date('2026-06-05') }] },
    { id: 'l2',  companyName: 'RetailMax Group',      contactPerson: 'Linda Chong',    industry: 'Retail',       aiScore: 72, urgencyScore: 6,  budgetPotential: 'RM 200K',  industryFit: 70, priority: 'medium' as const, stage: 'contacted'  as const, lastActivity: new Date('2026-06-06'), assignedRep: 'Mei Ling',  emailStatus: 'opened'      as const, nextAction: 'Follow-up on proposal',     interactions: [{ id: 'i3', type: 'email'   as const, description: 'Proposal sent',                     timestamp: new Date('2026-06-03') }] },
    { id: 'l3',  companyName: 'FinServe Asia',        contactPerson: 'Karim Abdullah', industry: 'Finance',      aiScore: 91, urgencyScore: 10, budgetPotential: 'RM 1M+',   industryFit: 92, priority: 'high'   as const, stage: 'qualified'  as const, lastActivity: new Date('2026-06-08'), assignedRep: 'Raj Kumar', emailStatus: 'replied'     as const, nextAction: 'Send contract draft',       interactions: [{ id: 'i4', type: 'meeting' as const, description: 'In-person demo — loved the product', timestamp: new Date('2026-06-06') }] },
    { id: 'l4',  companyName: 'GreenLogix',           contactPerson: 'Ben Ooi',        industry: 'Logistics',    aiScore: 55, urgencyScore: 4,  budgetPotential: 'RM 80K',   industryFit: 55, priority: 'low'    as const, stage: 'new_lead'   as const, lastActivity: new Date('2026-06-04'), assignedRep: 'Mei Ling',  emailStatus: 'not_sent'    as const, nextAction: 'Send intro email',          interactions: [] },
    { id: 'l5',  companyName: 'MediCare Solutions',   contactPerson: 'Dr. Siti Omar',  industry: 'Healthcare',   aiScore: 79, urgencyScore: 7,  budgetPotential: 'RM 300K',  industryFit: 78, priority: 'medium' as const, stage: 'contacted'  as const, lastActivity: new Date('2026-06-07'), assignedRep: 'Raj Kumar', emailStatus: 'sent'        as const, nextAction: 'Schedule follow-up call',   interactions: [{ id: 'i5', type: 'email'   as const, description: 'Intro email sent',                  timestamp: new Date('2026-06-05') }] },
    { id: 'l6',  companyName: 'EduTech Malaysia',     contactPerson: 'Prof. Rashid',   industry: 'Education',    aiScore: 66, urgencyScore: 5,  budgetPotential: 'RM 150K',  industryFit: 63, priority: 'medium' as const, stage: 'new_lead'   as const, lastActivity: new Date('2026-06-03'), assignedRep: 'Mei Ling',  emailStatus: 'not_sent'    as const, nextAction: 'Research company needs',    interactions: [] },
    { id: 'l7',  companyName: 'AutoFleet Systems',    contactPerson: 'James Wong',     industry: 'Automotive',   aiScore: 83, urgencyScore: 8,  budgetPotential: 'RM 400K',  industryFit: 80, priority: 'high'   as const, stage: 'contacted'  as const, lastActivity: new Date('2026-06-08'), assignedRep: 'Raj Kumar', emailStatus: 'draft_ready' as const, nextAction: 'Review and send proposal', interactions: [{ id: 'i6', type: 'call'    as const, description: 'Initial discovery call',            timestamp: new Date('2026-06-07') }] },
    { id: 'l8',  companyName: 'PropNest Realty',      contactPerson: 'Anita Sharma',   industry: 'Real Estate',  aiScore: 48, urgencyScore: 3,  budgetPotential: 'RM 60K',   industryFit: 45, priority: 'low'    as const, stage: 'new_lead'   as const, lastActivity: new Date('2026-06-02'), assignedRep: 'Mei Ling',  emailStatus: 'not_sent'    as const, nextAction: 'Qualify budget & needs',    interactions: [] },
    { id: 'l9',  companyName: 'CyberShield Corp',     contactPerson: 'Hafiz Ramli',    industry: 'Cybersecurity',aiScore: 95, urgencyScore: 10, budgetPotential: 'RM 2M+',   industryFit: 98, priority: 'high'   as const, stage: 'converted'  as const, lastActivity: new Date('2026-06-07'), assignedRep: 'Raj Kumar', emailStatus: 'replied'     as const, nextAction: 'Onboarding kickoff',       interactions: [{ id: 'i7', type: 'meeting' as const, description: 'Contract signed!',                  timestamp: new Date('2026-06-06') }] },
    { id: 'l10', companyName: 'FoodieHub Sdn Bhd',    contactPerson: 'Nurul Huda',     industry: 'F&B',          aiScore: 61, urgencyScore: 5,  budgetPotential: 'RM 120K',  industryFit: 58, priority: 'medium' as const, stage: 'contacted'  as const, lastActivity: new Date('2026-06-05'), assignedRep: 'Mei Ling',  emailStatus: 'sent'        as const, nextAction: 'Follow-up after 3 days',   interactions: [{ id: 'i8', type: 'email'   as const, description: 'Sent product overview deck',         timestamp: new Date('2026-06-04') }] },
  ]

  for (const lead of leadsData) {
    const { interactions, ...leadData } = lead
    await prisma.lead.upsert({
      where:  { id: lead.id },
      update: {},
      create: {
        ...leadData,
        interactions: { create: interactions },
      },
    })
  }

  console.log(`  ✓ ${leadsData.length} Leads + interactions seeded`)

  // ─── Email Templates ────────────────────────────────────
  const templates = await Promise.all([
    prisma.emailTemplate.upsert({ where: { id: 'et1' }, update: {}, create: { id: 'et1', name: 'Sales Introduction',    type: 'intro',    subject: 'Introducing AI Workspace — Built for {{industry}}',   body: 'Hi {{name}},\n\nI came across {{company}} and was impressed by your work in the {{industry}} space...' } }),
    prisma.emailTemplate.upsert({ where: { id: 'et2' }, update: {}, create: { id: 'et2', name: 'Follow-up Reminder',    type: 'followup', subject: 'Quick Follow-Up — {{company}}',                        body: 'Hi {{name}},\n\nJust circling back on my previous email regarding our AI platform...' } }),
    prisma.emailTemplate.upsert({ where: { id: 'et3' }, update: {}, create: { id: 'et3', name: 'Proposal Submission',   type: 'proposal', subject: 'Proposal for {{company}} — AI Recruitment Platform',  body: 'Hi {{name}},\n\nPlease find attached our tailored proposal for {{company}}...' } }),
    prisma.emailTemplate.upsert({ where: { id: 'et4' }, update: {}, create: { id: 'et4', name: 'Meeting Request',       type: 'meeting',  subject: 'Quick Chat — 15 min this week?',                      body: 'Hi {{name}},\n\nWould you be open for a quick 15-minute demo call this week?...' } }),
    prisma.emailTemplate.upsert({ where: { id: 'et5' }, update: {}, create: { id: 'et5', name: 'Thank You — Post Demo', type: 'thankyou', subject: 'Great speaking with you, {{name}}!',                  body: 'Hi {{name}},\n\nThank you so much for your time today. It was great learning about {{company}}...' } }),
  ])

  console.log(`  ✓ ${templates.length} Email templates seeded`)

  // ─── Notifications ──────────────────────────────────────
  const notifications = await Promise.all([
    prisma.notification.upsert({ where: { id: 'n1' }, update: {}, create: { id: 'n1', type: 'cv_scored',          title: 'New CV Scored',         message: 'Ahmad Rizal — 91% match for Senior Developer',      isRead: false, targetRole: 'hr_operator',    createdAt: new Date('2026-06-08T09:30:00') } }),
    prisma.notification.upsert({ where: { id: 'n2' }, update: {}, create: { id: 'n2', type: 'lead_stage_changed', title: 'Lead Stage Updated',    message: 'CyberShield Corp moved to Converted',               isRead: false, targetRole: 'sales_operator', createdAt: new Date('2026-06-08T08:15:00') } }),
    prisma.notification.upsert({ where: { id: 'n3' }, update: {}, create: { id: 'n3', type: 'email_sent',         title: 'Follow-up Email Sent',  message: 'Proposal sent to MediCare Solutions',                isRead: false, targetRole: 'sales_operator', createdAt: new Date('2026-06-07T16:45:00') } }),
    prisma.notification.upsert({ where: { id: 'n4' }, update: {}, create: { id: 'n4', type: 'cv_scored',          title: 'Batch Upload Complete', message: '24 CVs processed for UI/UX Designer role',           isRead: false, targetRole: 'hr_operator',    createdAt: new Date('2026-06-07T14:20:00') } }),
    prisma.notification.upsert({ where: { id: 'n5' }, update: {}, create: { id: 'n5', type: 'team_action',        title: 'Interview Scheduled',   message: 'Nurul Ain — interview set for Jun 12 at 10am',       isRead: false, targetRole: 'all',            createdAt: new Date('2026-06-07T11:00:00') } }),
    prisma.notification.upsert({ where: { id: 'n6' }, update: {}, create: { id: 'n6', type: 'lead_stage_changed', title: 'Lead Qualified',        message: 'TechCorp Sdn Bhd moved to Qualified stage',          isRead: true,  targetRole: 'sales_operator', createdAt: new Date('2026-06-06T15:30:00') } }),
    prisma.notification.upsert({ where: { id: 'n7' }, update: {}, create: { id: 'n7', type: 'cv_scored',          title: 'High Match Found',      message: 'Priya Nair — 94% match for DevOps Engineer',         isRead: true,  targetRole: 'hr_operator',    createdAt: new Date('2026-06-05T10:00:00') } }),
    prisma.notification.upsert({ where: { id: 'n8' }, update: {}, create: { id: 'n8', type: 'system_warning',     title: 'API Rate Limit',        message: 'Gemini API at 80% daily quota — failover on standby', isRead: true,  targetRole: 'admin',          createdAt: new Date('2026-06-05T08:00:00') } }),
  ])

  console.log(`  ✓ ${notifications.length} Notifications seeded`)

  // ─── Audit Entries ──────────────────────────────────────
  const adminUser  = await prisma.user.findUnique({ where: { email: 'admin@company.com' } })
  const hrUser     = await prisma.user.findUnique({ where: { email: 'sarah@company.com' } })
  const salesUser  = await prisma.user.findUnique({ where: { email: 'james@company.com' } })

  const auditData = [
    { id: 'a1',  userId: adminUser?.id,  userName: 'Abdul Rahman', userRole: 'admin'          as const, action: 'UPDATE' as const, module: 'Candidates' as const, target: 'Ahmad Rizal',        details: 'Status changed: New → Shortlisted',             ip: '192.168.1.10', createdAt: new Date('2026-06-08T09:30:00') },
    { id: 'a2',  userId: hrUser?.id,     userName: 'Sarah Ahmad',  userRole: 'hr_operator'    as const, action: 'CREATE' as const, module: 'Candidates' as const, target: '24 CVs uploaded',    details: 'Batch upload — UI/UX Designer role',             ip: '192.168.1.22', createdAt: new Date('2026-06-08T09:15:00') },
    { id: 'a3',  userId: salesUser?.id,  userName: 'Raj Kumar',    userRole: 'sales_operator' as const, action: 'UPDATE' as const, module: 'Leads'      as const, target: 'CyberShield Corp',   details: 'Stage changed: Qualified → Converted',           ip: '192.168.1.31', createdAt: new Date('2026-06-08T08:45:00') },
    { id: 'a4',  userId: adminUser?.id,  userName: 'Abdul Rahman', userRole: 'admin'          as const, action: 'LOGIN'  as const, module: 'Auth'       as const, target: 'admin@company.com',  details: 'Login successful — Chrome/macOS',                ip: '192.168.1.10', createdAt: new Date('2026-06-08T08:20:00') },
    { id: 'a5',  userId: salesUser?.id,  userName: 'Raj Kumar',    userRole: 'sales_operator' as const, action: 'CREATE' as const, module: 'Email'      as const, target: 'MediCare Solutions', details: 'Follow-up email sent — Proposal template',       ip: '192.168.1.31', createdAt: new Date('2026-06-07T16:45:00') },
    { id: 'a6',  userId: hrUser?.id,     userName: 'Sarah Ahmad',  userRole: 'hr_operator'    as const, action: 'UPDATE' as const, module: 'Candidates' as const, target: 'Nurul Ain',          details: 'Interview note added · Rating: ★★★★',            ip: '192.168.1.22', createdAt: new Date('2026-06-07T15:30:00') },
    { id: 'a7',  userId: salesUser?.id,  userName: 'Mei Ling',     userRole: 'sales_operator' as const, action: 'UPDATE' as const, module: 'Leads'      as const, target: 'RetailMax Group',    details: 'Stage changed: New Lead → Contacted',            ip: '192.168.1.45', createdAt: new Date('2026-06-07T14:10:00') },
    { id: 'a8',  userId: hrUser?.id,     userName: 'Sarah Ahmad',  userRole: 'hr_operator'    as const, action: 'UPDATE' as const, module: 'Candidates' as const, target: 'Nurul Ain',          details: 'Status changed: Reviewed → Interview Scheduled', ip: '192.168.1.22', createdAt: new Date('2026-06-07T11:05:00') },
    { id: 'a9',  userId: adminUser?.id,  userName: 'Abdul Rahman', userRole: 'admin'          as const, action: 'EXPORT' as const, module: 'Analytics'  as const, target: 'candidates_report',  details: 'CSV export — 10 candidates (all roles)',         ip: '192.168.1.10', createdAt: new Date('2026-06-06T17:00:00') },
    { id: 'a10', userId: salesUser?.id,  userName: 'Raj Kumar',    userRole: 'sales_operator' as const, action: 'UPDATE' as const, module: 'Leads'      as const, target: 'TechCorp Sdn Bhd',   details: 'Stage changed: Contacted → Qualified',           ip: '192.168.1.31', createdAt: new Date('2026-06-06T15:30:00') },
  ]

  for (const entry of auditData) {
    await prisma.auditEntry.upsert({ where: { id: entry.id }, update: {}, create: entry })
  }

  console.log(`  ✓ ${auditData.length} Audit entries seeded`)
  console.log('\n✅ Database seeded successfully!')
  console.log('\nTest credentials:')
  console.log('  admin@company.com   / password123  (Admin)')
  console.log('  sarah@company.com   / password123  (HR Operator)')
  console.log('  james@company.com   / password123  (Sales Operator)')
}

main()
  .catch(e => { console.error('❌ Seed failed:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
