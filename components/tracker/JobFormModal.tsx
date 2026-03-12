'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { JobApplication, JobStatus, ORDERED_STATUSES, STATUS_CONFIG } from '@/lib/types'

type FormData = {
  jobTitle: string
  company: string
  status: JobStatus
  dateApplied: string
  nextFollowUp: string
  notes: string
  jobUrl: string
  salary: string
  location: string
}

const EMPTY: FormData = {
  jobTitle: '',
  company: '',
  status: 'applied',
  dateApplied: new Date().toISOString().split('T')[0],
  nextFollowUp: '',
  notes: '',
  jobUrl: '',
  salary: '',
  location: '',
}

interface Props {
  open: boolean
  onClose: () => void
  onSave: (data: FormData) => void
  initial?: Partial<JobApplication>
  mode?: 'create' | 'edit'
}

export function JobFormModal({ open, onClose, onSave, initial, mode = 'create' }: Props) {
  const [form, setForm] = useState<FormData>({
    ...EMPTY,
    ...(initial
      ? {
          jobTitle: initial.jobTitle ?? '',
          company: initial.company ?? '',
          status: initial.status ?? 'applied',
          dateApplied: initial.dateApplied ?? EMPTY.dateApplied,
          nextFollowUp: initial.nextFollowUp ?? '',
          notes: initial.notes ?? '',
          jobUrl: initial.jobUrl ?? '',
          salary: initial.salary ?? '',
          location: initial.location ?? '',
        }
      : {}),
  })

  const set = (key: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.jobTitle.trim() || !form.company.trim()) return
    onSave(form)
    onClose()
    setForm(EMPTY)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'Add Application' : 'Edit Application'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 sm:col-span-1">
            <label className="label">Job Title *</label>
            <input
              className="input"
              placeholder="e.g. ML Engineer"
              value={form.jobTitle}
              onChange={set('jobTitle')}
              required
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="label">Company *</label>
            <input
              className="input"
              placeholder="e.g. DeepMind"
              value={form.company}
              onChange={set('company')}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={set('status')}>
              {ORDERED_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Location</label>
            <input
              className="input"
              placeholder="e.g. London (hybrid)"
              value={form.location}
              onChange={set('location')}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Date Applied</label>
            <input
              type="date"
              className="input"
              value={form.dateApplied}
              onChange={set('dateApplied')}
            />
          </div>
          <div>
            <label className="label">Next Follow-up</label>
            <input
              type="date"
              className="input"
              value={form.nextFollowUp}
              onChange={set('nextFollowUp')}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Salary / Range</label>
            <input
              className="input"
              placeholder="e.g. £70k–£90k"
              value={form.salary}
              onChange={set('salary')}
            />
          </div>
          <div>
            <label className="label">Job URL</label>
            <input
              type="url"
              className="input"
              placeholder="https://..."
              value={form.jobUrl}
              onChange={set('jobUrl')}
            />
          </div>
        </div>

        <div>
          <label className="label">Notes</label>
          <textarea
            className="input resize-none"
            rows={3}
            placeholder="Interview notes, recruiter name, key requirements..."
            value={form.notes}
            onChange={set('notes')}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {mode === 'create' ? 'Add Application' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
