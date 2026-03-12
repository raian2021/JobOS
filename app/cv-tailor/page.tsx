import { SparklesIcon } from 'lucide-react'
import { CVTailorForm } from '@/components/cv-tailor/CVTailorForm'

export default function CVTailorPage() {
  return (
    <div className="min-h-full">
      <div className="px-6 py-6 border-b border-slate-800">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-brand-900/50 rounded-lg border border-brand-800/50 flex-shrink-0">
            <SparklesIcon className="w-5 h-5 text-brand-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">CV Tailor</h1>
            <p className="text-sm text-slate-500 mt-0.5 max-w-xl">
              Paste a job description and your current bullet points. Claude will identify keyword gaps
              and rewrite your bullets to match the role — without fabricating experience.
            </p>
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        <CVTailorForm />
      </div>
    </div>
  )
}
