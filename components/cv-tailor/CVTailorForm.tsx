'use client'

import { useState } from 'react'
import {
  SparklesIcon, AlertCircleIcon, CheckCircle2Icon,
  ChevronDownIcon, ChevronUpIcon, CopyIcon, CheckIcon,
  TrendingUpIcon, ZapIcon, PlusCircleIcon, ArrowRightIcon
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface KeywordGap {
  keyword: string
  importance: 'high' | 'medium' | 'low'
  context: string
}

interface BulletRewrite {
  original: string
  rewritten: string
  changes: string
}

interface NewBullet {
  bullet: string
  rationale: string
}

interface AnalysisResult {
  keywordsFound: string[]
  keywordGaps: KeywordGap[]
  bulletRewrites: BulletRewrite[]
  suggestedNewBullets: NewBullet[]
  overallFitScore: number
  fitNotes: string
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded text-slate-600 hover:text-slate-300 hover:bg-slate-700 transition-colors"
      title="Copy"
    >
      {copied ? <CheckIcon className="w-3.5 h-3.5 text-emerald-400" /> : <CopyIcon className="w-3.5 h-3.5" />}
    </button>
  )
}

function FitScore({ score }: { score: number }) {
  const color =
    score >= 75 ? 'text-emerald-400' :
    score >= 50 ? 'text-amber-400' :
    'text-red-400'
  const trackColor =
    score >= 75 ? 'bg-emerald-500' :
    score >= 50 ? 'bg-amber-500' :
    'bg-red-500'
  const label =
    score >= 75 ? 'Strong match' :
    score >= 50 ? 'Moderate match' :
    'Weak match'

  return (
    <div className="card p-5 flex items-center gap-5">
      <div className="flex-shrink-0 text-center">
        <p className={cn('text-4xl font-bold tabular-nums', color)}>{score}</p>
        <p className="text-xs text-slate-500 mt-0.5">/ 100</p>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-sm font-semibold text-slate-200">Fit Score</p>
          <span className={cn('text-xs font-medium', color)}>{label}</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all duration-700', trackColor)}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
    </div>
  )
}

function CollapsibleSection({
  title, icon: Icon, count, children, defaultOpen = true, accent
}: {
  title: string
  icon: React.ElementType
  count?: number
  children: React.ReactNode
  defaultOpen?: boolean
  accent?: string
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <Icon className={cn('w-4 h-4', accent ?? 'text-slate-400')} />
          <span className="text-sm font-semibold text-slate-200">{title}</span>
          {count !== undefined && (
            <span className="badge bg-slate-800 text-slate-400 border border-slate-700">{count}</span>
          )}
        </div>
        {open ? <ChevronUpIcon className="w-4 h-4 text-slate-600" /> : <ChevronDownIcon className="w-4 h-4 text-slate-600" />}
      </button>
      {open && <div className="px-5 pb-5 pt-0 border-t border-slate-800">{children}</div>}
    </div>
  )
}

const IMPORTANCE_CONFIG = {
  high: { label: 'High', class: 'bg-red-900/30 text-red-400 border-red-800/50' },
  medium: { label: 'Medium', class: 'bg-amber-900/30 text-amber-400 border-amber-800/50' },
  low: { label: 'Low', class: 'bg-slate-800 text-slate-400 border-slate-700' },
}

export function CVTailorForm() {
  const [jobDescription, setJobDescription] = useState('')
  const [currentBullets, setCurrentBullets] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyse = async () => {
    if (!jobDescription.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch('/api/cv-tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription, currentBullets }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Request failed')
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Input section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <label className="label flex items-center gap-2">
            Job Description *
          </label>
          <p className="text-xs text-slate-500 mb-3">
            Paste the full job description — requirements, responsibilities, about the company.
          </p>
          <textarea
            className="input resize-none font-mono text-xs"
            rows={16}
            placeholder="Senior ML Engineer at Anthropic

We're looking for someone with experience in:
- PyTorch / JAX for model training
- LLM fine-tuning and RLHF
- Distributed training (FSDP, DeepSpeed)
..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </div>

        <div className="card p-5">
          <label className="label">Your Current CV Bullet Points</label>
          <p className="text-xs text-slate-500 mb-3">
            Paste your existing bullet points. Leave blank to get suggestions from scratch.
          </p>
          <textarea
            className="input resize-none font-mono text-xs"
            rows={16}
            placeholder="• Built end-to-end ML pipeline using FastAPI and PostgreSQL for automated candidate matching at Odgers Berndtson

• Developed RESTful API serving ML model predictions with 99.9% uptime, handling 1000+ daily requests

• Achieved AWS ML Associate certification, implementing SageMaker training jobs for production workloads

• Built RAG pipeline using LangChain and vector embeddings for internal knowledge retrieval tool

• Engineered Next.js dashboard for real-time ML model monitoring and performance metrics"
            value={currentBullets}
            onChange={(e) => setCurrentBullets(e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleAnalyse}
          disabled={loading || !jobDescription.trim()}
          className="btn-primary px-8 py-3 text-base"
        >
          {loading ? (
            <>
              <SparklesIcon className="w-4 h-4 animate-spin" />
              Analysing with Claude...
            </>
          ) : (
            <>
              <SparklesIcon className="w-4 h-4" />
              Analyse & Tailor CV
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="card border-red-800/50 bg-red-900/10 p-4 flex items-start gap-3">
          <AlertCircleIcon className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-400">Analysis failed</p>
            <p className="text-xs text-red-500/80 mt-1">{error}</p>
            {error.includes('API') && (
              <p className="text-xs text-slate-500 mt-2">
                Make sure ANTHROPIC_API_KEY is set in your .env.local file.
              </p>
            )}
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {/* Fit Score */}
          <FitScore score={result.overallFitScore} />

          {result.fitNotes && (
            <div className="card p-4 bg-brand-900/20 border-brand-800/50">
              <p className="text-sm text-brand-300 leading-relaxed">{result.fitNotes}</p>
            </div>
          )}

          {/* Keywords found */}
          <CollapsibleSection
            title="Keywords Already Present"
            icon={CheckCircle2Icon}
            count={result.keywordsFound?.length}
            accent="text-emerald-400"
          >
            <div className="flex flex-wrap gap-2 mt-4">
              {result.keywordsFound?.map((kw) => (
                <span key={kw} className="badge bg-emerald-900/20 text-emerald-400 border border-emerald-800/40">
                  <CheckCircle2Icon className="w-3 h-3" />
                  {kw}
                </span>
              ))}
            </div>
          </CollapsibleSection>

          {/* Keyword gaps */}
          <CollapsibleSection
            title="Keyword Gaps"
            icon={AlertCircleIcon}
            count={result.keywordGaps?.length}
            accent="text-amber-400"
          >
            <div className="mt-4 space-y-3">
              {result.keywordGaps?.sort((a, b) => {
                const order = { high: 0, medium: 1, low: 2 }
                return order[a.importance] - order[b.importance]
              }).map((gap, i) => (
                <div key={i} className="flex items-start gap-3 py-2.5 border-b border-slate-800 last:border-0">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <code className="text-sm font-mono font-semibold text-slate-200">{gap.keyword}</code>
                      <span className={cn(
                        'badge border text-[10px]',
                        IMPORTANCE_CONFIG[gap.importance].class
                      )}>
                        {gap.importance}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{gap.context}</p>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleSection>

          {/* Bullet rewrites */}
          {result.bulletRewrites?.length > 0 && (
            <CollapsibleSection
              title="Bullet Point Rewrites"
              icon={ZapIcon}
              count={result.bulletRewrites?.length}
              accent="text-brand-400"
            >
              <div className="mt-4 space-y-5">
                {result.bulletRewrites.map((rw, i) => (
                  <div key={i} className="space-y-2">
                    {rw.original && (
                      <div className="bg-slate-800/60 rounded-lg p-3 border border-slate-700/50">
                        <p className="text-[10px] text-slate-600 uppercase tracking-wide mb-1.5 font-medium">Before</p>
                        <p className="text-sm text-slate-400 leading-relaxed">{rw.original}</p>
                      </div>
                    )}
                    <div className="flex items-start gap-1">
                      <ArrowRightIcon className="w-4 h-4 text-brand-500 flex-shrink-0 mt-2.5" />
                      <div className="flex-1 bg-brand-900/20 rounded-lg p-3 border border-brand-800/40">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[10px] text-brand-500 uppercase tracking-wide mb-1.5 font-medium">After</p>
                          <CopyButton text={rw.rewritten} />
                        </div>
                        <p className="text-sm text-slate-200 leading-relaxed">{rw.rewritten}</p>
                      </div>
                    </div>
                    {rw.changes && (
                      <p className="text-xs text-slate-600 pl-5 italic">{rw.changes}</p>
                    )}
                  </div>
                ))}
              </div>
            </CollapsibleSection>
          )}

          {/* Suggested new bullets */}
          {result.suggestedNewBullets?.length > 0 && (
            <CollapsibleSection
              title="Suggested New Bullet Points"
              icon={PlusCircleIcon}
              count={result.suggestedNewBullets?.length}
              accent="text-violet-400"
            >
              <div className="mt-4 space-y-3">
                {result.suggestedNewBullets.map((nb, i) => (
                  <div key={i} className="bg-violet-900/20 rounded-lg p-3 border border-violet-800/40">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm text-slate-200 leading-relaxed flex-1">{nb.bullet}</p>
                      <CopyButton text={nb.bullet} />
                    </div>
                    <p className="text-xs text-violet-500/80 mt-2 italic">{nb.rationale}</p>
                  </div>
                ))}
              </div>
            </CollapsibleSection>
          )}
        </div>
      )}
    </div>
  )
}
