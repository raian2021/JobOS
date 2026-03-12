'use client'

import { useState, useEffect, useCallback } from 'react'
import { PlusIcon, TrendingUpIcon, CalendarCheckIcon, MailIcon, AwardIcon } from 'lucide-react'
import { KanbanBoard } from '@/components/tracker/KanbanBoard'
import { JobFormModal } from '@/components/tracker/JobFormModal'
import { JobApplication, STATUS_CONFIG } from '@/lib/types'
import { getApplications, createApplication, seedSampleData } from '@/lib/storage'

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType
  label: string
  value: string | number
  sub?: string
  color: string
}) {
  return (
    <div className="card flex items-start gap-3 p-4">
      <div className={`p-2 rounded-lg ${color} flex-shrink-0`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium truncate">{label}</p>
        <p className="text-2xl font-bold text-slate-100 leading-tight mt-0.5">{value}</p>
        {sub && <p className="text-[11px] text-slate-600 mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  )
}

export default function TrackerPage() {
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [addOpen, setAddOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  const refresh = useCallback(() => {
    setApplications(getApplications())
  }, [])

  useEffect(() => {
    seedSampleData()
    refresh()
    setMounted(true)
  }, [refresh])

  const handleCreate = (data: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>) => {
    createApplication(data)
    refresh()
  }

  const active = applications.filter((a) => !['rejected', 'withdrawn'].includes(a.status))
  const interviews = applications.filter((a) => a.status === 'interview')
  const offers = applications.filter((a) => a.status === 'offer')
  const overdue = applications.filter(
    (a) => a.nextFollowUp && new Date(a.nextFollowUp) < new Date()
  )

  if (!mounted) return null

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex-shrink-0 px-6 pt-6 pb-4 border-b border-slate-800">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Application Tracker</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {applications.length} application{applications.length !== 1 ? 's' : ''} across all stages
            </p>
          </div>
          <button onClick={() => setAddOpen(true)} className="btn-primary">
            <PlusIcon className="w-4 h-4" />
            Add Application
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            icon={TrendingUpIcon}
            label="Active Applications"
            value={active.length}
            sub="Wishlist to offer"
            color="bg-brand-900/50 text-brand-400"
          />
          <StatCard
            icon={CalendarCheckIcon}
            label="Interviews"
            value={interviews.length}
            sub={interviews.map((j) => j.company).join(', ') || 'None scheduled'}
            color="bg-amber-900/40 text-amber-400"
          />
          <StatCard
            icon={AwardIcon}
            label="Offers"
            value={offers.length}
            sub={offers.length > 0 ? offers.map((j) => j.company).join(', ') : 'Keep going!'}
            color="bg-emerald-900/40 text-emerald-400"
          />
          <StatCard
            icon={MailIcon}
            label="Overdue Follow-ups"
            value={overdue.length}
            sub={overdue.length > 0 ? 'Needs attention' : 'All up to date'}
            color={overdue.length > 0 ? 'bg-red-900/40 text-red-400' : 'bg-slate-800 text-slate-500'}
          />
        </div>
      </div>

      {/* Kanban board */}
      <div className="flex-1 overflow-hidden">
        <KanbanBoard applications={applications} onUpdate={refresh} />
      </div>

      <JobFormModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={handleCreate}
        mode="create"
      />
    </div>
  )
}
