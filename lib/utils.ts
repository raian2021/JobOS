import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function isOverdue(dateStr: string | undefined): boolean {
  if (!dateStr) return false
  return new Date(dateStr) < new Date()
}

export function isDueSoon(dateStr: string | undefined, daysAhead = 3): boolean {
  if (!dateStr) return false
  const target = new Date(dateStr)
  const now = new Date()
  const cutoff = new Date()
  cutoff.setDate(now.getDate() + daysAhead)
  return target >= now && target <= cutoff
}
