import { MessageSquareIcon } from 'lucide-react'
import { OutreachForm } from '@/components/outreach/OutreachForm'

export default function OutreachPage() {
  return (
    <div className="min-h-full">
      <div className="px-6 py-6 border-b border-slate-800">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-violet-900/40 rounded-lg border border-violet-800/50 flex-shrink-0">
            <MessageSquareIcon className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Recruiter Outreach</h1>
            <p className="text-sm text-slate-500 mt-0.5 max-w-xl">
              Paste a job posting, LinkedIn profile, or company description. Claude generates
              3 personalised message variants — direct, conversational, and technical — for
              LinkedIn DMs or cold emails.
            </p>
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        <OutreachForm />
      </div>
    </div>
  )
}
