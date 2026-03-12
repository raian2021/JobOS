'use client'

import { CalendarIcon, MapPinIcon, BanknoteIcon, ExternalLinkIcon, ClockIcon } from 'lucide-react'
import { JobApplication, STATUS_CONFIG } from '@/lib/types'
import { cn, formatDate, isOverdue, isDueSoon } from '@/lib/utils'

interface Props {
  job: JobApplication
  onClick: (job: JobApplication) => void
  isDragging?: boolean
}

export function JobCard({ job, onClick, isDragging }: Props) {
  const cfg = STATUS_CONFIG[job.status]
  const overdue = isOverdue(job.nextFollowUp)
  const dueSoon = isDueSoon(job.nextFollowUp)

  return (
    <div
      onClick={() => onClick(job)}
      className={cn(
        'kanban-card',
        isDragging && 'opacity-40 rotate-1 scale-95',
        'hover:translate-y-[-1px]'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-100 leading-snug truncate">
            {job.jobTitle}
          </p>
          <p className="text-xs text-slate-400 mt-0.5 truncate">{job.company}</p>
        </div>
        {job.jobUrl && (
          <a
            href={job.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-slate-600 hover:text-slate-400 flex-shrink-0 mt-0.5 transition-colors"
          >
            <ExternalLinkIcon className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-3">
        {job.location && (
          <span className="flex items-center gap-1 text-[11px] text-slate-500">
            <MapPinIcon className="w-3 h-3" />
            {job.location}
          </span>
        )}
        {job.salary && (
          <span className="flex items-center gap-1 text-[11px] text-slate-500">
            <BanknoteIcon className="w-3 h-3" />
            {job.salary}
          </span>
        )}
      </div>

      {/* Dates */}
      <div className="space-y-1.5 mb-3">
        {job.dateApplied && (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <CalendarIcon className="w-3 h-3 flex-shrink-0" />
            <span>Applied {formatDate(job.dateApplied)}</span>
          </div>
        )}
        {job.nextFollowUp && (
          <div
            className={cn(
              'flex items-center gap-1.5 text-[11px]',
              overdue
                ? 'text-red-400'
                : dueSoon
                  ? 'text-amber-400'
                  : 'text-slate-500'
            )}
          >
            <ClockIcon className="w-3 h-3 flex-shrink-0" />
            <span>
              Follow-up {formatDate(job.nextFollowUp)}
              {overdue && ' · Overdue'}
              {!overdue && dueSoon && ' · Soon'}
            </span>
          </div>
        )}
      </div>

      {/* Notes preview */}
      {job.notes && (
        <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2 border-t border-slate-800 pt-2.5 mt-2.5">
          {job.notes}
        </p>
      )}
    </div>
  )
}
