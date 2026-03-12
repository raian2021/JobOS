'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { JobApplication, JobStatus, STATUS_CONFIG } from '@/lib/types'
import { JobCard } from './JobCard'
import { cn } from '@/lib/utils'

interface Props {
  status: JobStatus
  jobs: JobApplication[]
  onCardClick: (job: JobApplication) => void
}

export function KanbanColumn({ status, jobs, onCardClick }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const cfg = STATUS_CONFIG[status]

  return (
    <div className="kanban-col">
      {/* Column header */}
      <div className="flex items-center justify-between px-1 mb-1">
        <div className="flex items-center gap-2">
          <span className={cn('w-2 h-2 rounded-full flex-shrink-0', cfg.dot)} />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
            {cfg.label}
          </span>
        </div>
        <span className="text-xs text-slate-600 font-medium">
          {jobs.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex flex-col gap-2.5 min-h-[120px] rounded-xl p-2 transition-colors duration-150',
          isOver
            ? 'bg-brand-600/10 ring-2 ring-brand-500/40 ring-inset'
            : 'bg-slate-900/30'
        )}
      >
        <SortableContext
          items={jobs.map((j) => j.id)}
          strategy={verticalListSortingStrategy}
        >
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onClick={onCardClick} />
          ))}
        </SortableContext>

        {jobs.length === 0 && (
          <div className="flex items-center justify-center h-[80px] border-2 border-dashed border-slate-800 rounded-lg">
            <p className="text-xs text-slate-700">Drop here</p>
          </div>
        )}
      </div>
    </div>
  )
}
