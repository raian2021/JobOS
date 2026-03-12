import { JobApplication, JobStatus } from './types'

const STORAGE_KEY = 'jobos_applications'

function generateId(): string {
  return `job_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function getApplications(): JobApplication[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveApplications(apps: JobApplication[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(apps))
}

export function createApplication(
  data: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>
): JobApplication {
  const now = new Date().toISOString()
  const app: JobApplication = { ...data, id: generateId(), createdAt: now, updatedAt: now }
  const apps = getApplications()
  saveApplications([app, ...apps])
  return app
}

export function updateApplication(
  id: string,
  updates: Partial<Omit<JobApplication, 'id' | 'createdAt'>>
): JobApplication | null {
  const apps = getApplications()
  const idx = apps.findIndex((a) => a.id === id)
  if (idx === -1) return null
  const updated = { ...apps[idx], ...updates, updatedAt: new Date().toISOString() }
  apps[idx] = updated
  saveApplications(apps)
  return updated
}

export function deleteApplication(id: string): void {
  const apps = getApplications().filter((a) => a.id !== id)
  saveApplications(apps)
}

export function moveApplication(id: string, newStatus: JobStatus): JobApplication | null {
  return updateApplication(id, { status: newStatus })
}

export function seedSampleData(): void {
  const existing = getApplications()
  if (existing.length > 0) return

  const samples: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>[] = [
    {
      jobTitle: 'ML Engineer',
      company: 'DeepMind',
      status: 'interview',
      dateApplied: '2026-02-28',
      nextFollowUp: '2026-03-15',
      notes: 'Passed HackerRank screen. Onsite scheduled with the research team.',
      jobUrl: '',
      salary: '£90k–£110k',
      location: 'London',
    },
    {
      jobTitle: 'AI Engineer',
      company: 'Wayve',
      status: 'phone_screen',
      dateApplied: '2026-03-01',
      nextFollowUp: '2026-03-14',
      notes: 'Intro call with recruiter went well. Technical interview TBC.',
      jobUrl: '',
      salary: '£75k–£95k',
      location: 'London (hybrid)',
    },
    {
      jobTitle: 'Backend Engineer – AI Platform',
      company: 'Monzo',
      status: 'applied',
      dateApplied: '2026-03-05',
      nextFollowUp: '2026-03-19',
      notes: 'Applied via their jobs page. Referenced FastAPI & PostgreSQL experience.',
      jobUrl: '',
      salary: '£70k–£85k',
      location: 'London',
    },
    {
      jobTitle: 'NLP Engineer',
      company: 'Speechmatics',
      status: 'applied',
      dateApplied: '2026-03-07',
      nextFollowUp: '',
      notes: 'Strong NLP focus, good fit with MSc AI starting Sep.',
      jobUrl: '',
      salary: '£65k–£80k',
      location: 'Cambridge (remote-friendly)',
    },
    {
      jobTitle: 'Senior AI Engineer',
      company: 'Stability AI',
      status: 'rejected',
      dateApplied: '2026-02-20',
      nextFollowUp: '',
      notes: 'Rejected after technical screen — asked for more senior exp.',
      jobUrl: '',
      salary: '£80k',
      location: 'Remote',
    },
    {
      jobTitle: 'Solutions Engineer',
      company: 'Anthropic',
      status: 'wishlist',
      dateApplied: '',
      nextFollowUp: '',
      notes: 'Dream job. Prep Claude API portfolio projects before applying.',
      jobUrl: '',
      salary: '',
      location: 'London',
    },
  ]

  const now = new Date().toISOString()
  const apps: JobApplication[] = samples.map((s) => ({
    ...s,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  }))
  saveApplications(apps)
}
