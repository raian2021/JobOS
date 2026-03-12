'use client'

import { useState, useCallback } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import { JobApplication, JobStatus, ORDERED_STATUSES, STATUS_CONFIG } from '@/lib/types'
import { JobCard } from './JobCard'
import { KanbanColumn } from './KanbanColumn'
import { JobDetailModal } from './JobDetailModal'
import { JobFormModal } from './JobFormModal'
import { moveApplication, updateApplication, deleteApplication } from '@/lib/storage'

interface Props {
  applications: JobApplication[]
  onUpdate: () => void
}

export function KanbanBoard({ applications, onUpdate }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selectedJob, setSelectedJob] = useState<JobApplication | null>(null)
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  const byStatus = useCallback(
    (status: JobStatus) => applications.filter((a) => a.status === status),
    [applications]
  )

  const activeJob = activeId ? applications.find((a) => a.id === activeId) : null

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveId(active.id as string)
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null)
    if (!over) return
    const newStatus = over.id as JobStatus
    if (!ORDERED_STATUSES.includes(newStatus)) return
    const job = applications.find((a) => a.id === active.id)
    if (!job || job.status === newStatus) return
    moveApplication(job.id, newStatus)
    onUpdate()
  }

  const handleStatusChange = (id: string, status: JobStatus) => {
    moveApplication(id, status)
    onUpdate()
  }

  const handleDelete = (id: string) => {
    deleteApplication(id)
    onUpdate()
  }

  const handleEditSave = (data: Parameters<typeof updateApplication>[1]) => {
    if (!editingJob) return
    updateApplication(editingJob.id, data)
    setEditingJob(null)
    onUpdate()
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-6 px-6 scrollbar-none h-full items-start pt-4">
          {ORDERED_STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              jobs={byStatus(status)}
              onCardClick={setSelectedJob}
            />
          ))}
        </div>
        <DragOverlay>
          {activeJob && (
            <div className="rotate-2 shadow-2xl shadow-black/40">
              <JobCard job={activeJob} onClick={() => {}} isDragging />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <JobDetailModal
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onEdit={(job) => { setSelectedJob(null); setEditingJob(job) }}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
      />

      <JobFormModal
        open={!!editingJob}
        onClose={() => setEditingJob(null)}
        onSave={(data) => handleEditSave(data)}
        initial={editingJob ?? undefined}
        mode="edit"
      />
    </>
  )
}
