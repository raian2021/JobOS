'use client'

import { useState } from 'react'
import {
  CalendarIcon, MapPinIcon, BanknoteIcon, ExternalLinkIcon,
  ClockIcon, PencilIcon, Trash2Icon, ArrowRightIcon
} from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { JobApplication, JobStatus, ORDERED_STATUSES, STATUS_CONFIG } from '@/lib/types'
import { cn, formatDate, isOverdue } from '@/lib/utils'

interface Props {
  job: JobApplication | null
  onClose: () => void
  onEdit: (job: JobApplication) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: JobStatus) => void
}

export function JobDetailModal({ job, onClose, onEdit, onDelete, onStatusChange }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!job) return null

  const cfg = STATUS_CONFIG[job.status]
  const overdue = isOverdue(job.nextFollowUp)

  const handleDelete = () => {
    if (!confirmDelete) { setConfirmDelete(true); return }
    onDelete(job.id)
    onClose()
  }

  return (
    <Modal open={!!job} onClose={onClose} title="Application Detail" size="lg">
      <div className="px-6 py-5 space-y-5">
        {/* Title + company */}
        <div>
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-slate-100">{job.jobTitle}</h2>
              <p className="text-base text-slate-400 mt-0.5">{job.company}</p>
            </div>
            <span className={cn('badge mt-1 flex-shrink-0', cfg.bg, cfg.color, 'border', cfg.border)}>
              <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />
              {cfg.label}
            </span>
          </div>
        </div>

        {/* Meta */}
        <div className="grid grid-cols-2 gap-3">
          {job.location && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <MapPinIcon className="w-4 h-4 text-slate-600" />
              {job.location}
            </div>
          )}
          {job.salary && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <BanknoteIcon className="w-4 h-4 text-slate-600" />
              {job.salary}
            </div>
          )}
          {job.dateApplied && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <CalendarIcon className="w-4 h-4 text-slate-600" />
              Applied {formatDate(job.dateApplied)}
            </div>
          )}
          {job.nextFollowUp && (
            <div className={cn('flex items-center gap-2 text-sm', overdue ? 'text-red-400' : 'text-slate-400')}>
              <ClockIcon className={cn('w-4 h-4', overdue ? 'text-red-500' : 'text-slate-600')} />
              Follow-up {formatDate(job.nextFollowUp)}
              {overdue && <span className="badge bg-red-900/30 text-red-400 border border-red-800/50 text-[10px]">Overdue</span>}
            </div>
          )}
          {job.jobUrl && (
            <div className="flex items-center gap-2 text-sm col-span-2">
              <ExternalLinkIcon className="w-4 h-4 text-slate-600" />
              <a
                href={job.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:text-brand-300 truncate transition-colors"
              >
                {job.jobUrl}
              </a>
            </div>
          )}
        </div>

        {/* Notes */}
        {job.notes && (
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Notes</p>
            <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{job.notes}</p>
          </div>
        )}

        {/* Move status */}
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Move to</p>
          <div className="flex flex-wrap gap-2">
            {ORDERED_STATUSES.filter((s) => s !== job.status).map((s) => {
              const c = STATUS_CONFIG[s]
              return (
                <button
                  key={s}
                  onClick={() => { onStatusChange(job.id, s); onClose() }}
                  className={cn(
                    'badge cursor-pointer border transition-all hover:scale-105',
                    c.bg, c.color, c.border, 'hover:opacity-90'
                  )}
                >
                  <ArrowRightIcon className="w-3 h-3" />
                  {c.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <button
            onClick={handleDelete}
            className={cn('btn-danger text-xs', confirmDelete && 'bg-red-700/50 text-red-300')}
          >
            <Trash2Icon className="w-3.5 h-3.5" />
            {confirmDelete ? 'Click again to confirm' : 'Delete'}
          </button>
          <button
            onClick={() => { onEdit(job); onClose() }}
            className="btn-secondary text-xs"
          >
            <PencilIcon className="w-3.5 h-3.5" />
            Edit
          </button>
        </div>
      </div>
    </Modal>
  )
}
