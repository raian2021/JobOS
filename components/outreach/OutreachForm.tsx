'use client'

import { useState } from 'react'
import {
  MessageSquareIcon, LinkedinIcon, BriefcaseIcon, BuildingIcon,
  MailIcon, SparklesIcon, AlertCircleIcon, CopyIcon, CheckIcon,
  LightbulbIcon, ArrowRightIcon, UserIcon
} from 'lucide-react'
import { cn } from '@/lib/utils'

type InputType = 'job_post' | 'linkedin_profile' | 'company'
type MessageType = 'linkedin_dm' | 'email'

interface Variant {
  tone: string
  subject: string | null
  message: string
  wordCount: number
  why: string
}

interface OutreachResult {
  context: {
    companyOrPerson: string
    role: string | null
    keyHook: string
  }
  variants: Variant[]
  followUpLine: string
}

const INPUT_TYPES: { value: InputType; label: string; icon: React.ElementType; placeholder: string }[] = [
  {
    value: 'job_post',
    label: 'Job Posting',
    icon: BriefcaseIcon,
    placeholder: `ML Engineer at Wayve

About the role:
We're building the first foundation model for autonomous driving...

Requirements:
- 3+ years ML engineering experience
- PyTorch, distributed training
- Experience with large-scale data pipelines...`,
  },
  {
    value: 'linkedin_profile',
    label: 'LinkedIn Profile',
    icon: UserIcon,
    placeholder: `Sarah Chen
Engineering Manager, AI Platform @ Monzo
London, UK

About:
I lead the AI Platform team at Monzo, where we're building the
infrastructure that powers ML models across the bank...

Experience:
- Monzo: Eng Manager, AI Platform (2022–present)
- Google: Senior SWE, Google Brain (2019–2022)
...`,
  },
  {
    value: 'company',
    label: 'Company',
    icon: BuildingIcon,
    placeholder: `Cohere — enterprise AI for the world's leading companies.

Cohere builds large language models and NLP tools for enterprise.
Their platform lets businesses build on top of state-of-the-art LLMs
with fine-tuning, embeddings, and retrieval APIs...`,
  },
]

function CopyButton({ text, size = 'sm' }: { text: string; size?: 'sm' | 'md' }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={handleCopy}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg transition-colors',
        size === 'sm'
          ? 'px-2.5 py-1.5 text-xs btn-secondary'
          : 'px-3 py-2 text-sm btn-secondary'
      )}
    >
      {copied ? (
        <><CheckIcon className="w-3.5 h-3.5 text-emerald-400" /> Copied</>
      ) : (
        <><CopyIcon className="w-3.5 h-3.5" /> Copy</>
      )}
    </button>
  )
}

const TONE_COLORS: Record<string, string> = {
  'Direct & confident': 'border-brand-700/50 bg-brand-900/10',
  'Curious & conversational': 'border-amber-700/50 bg-amber-900/10',
  'Technical peer': 'border-violet-700/50 bg-violet-900/10',
}

const TONE_BADGE_COLORS: Record<string, string> = {
  'Direct & confident': 'bg-brand-900/40 text-brand-400 border-brand-700/50',
  'Curious & conversational': 'bg-amber-900/30 text-amber-400 border-amber-700/50',
  'Technical peer': 'bg-violet-900/30 text-violet-400 border-violet-700/50',
}

export function OutreachForm() {
  const [input, setInput] = useState('')
  const [inputType, setInputType] = useState<InputType>('job_post')
  const [messageType, setMessageType] = useState<MessageType>('linkedin_dm')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<OutreachResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedVariant, setSelectedVariant] = useState(0)

  const activeInputConfig = INPUT_TYPES.find((t) => t.value === inputType)!

  const handleGenerate = async () => {
    if (!input.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    setSelectedVariant(0)

    try {
      const res = await fetch('/api/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, inputType, messageType }),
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

  const currentVariant = result?.variants[selectedVariant]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Input type + format toggles */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-slate-800/60 rounded-xl p-1 border border-slate-700/50">
          {INPUT_TYPES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setInputType(value)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                inputType === value
                  ? 'bg-slate-700 text-slate-100 shadow-sm'
                  : 'text-slate-500 hover:text-slate-300'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-slate-800/60 rounded-xl p-1 border border-slate-700/50">
          <button
            onClick={() => setMessageType('linkedin_dm')}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
              messageType === 'linkedin_dm'
                ? 'bg-slate-700 text-slate-100 shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            )}
          >
            <LinkedinIcon className="w-3.5 h-3.5" />
            LinkedIn DM
          </button>
          <button
            onClick={() => setMessageType('email')}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
              messageType === 'email'
                ? 'bg-slate-700 text-slate-100 shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            )}
          >
            <MailIcon className="w-3.5 h-3.5" />
            Cold Email
          </button>
        </div>
      </div>

      {/* Input area */}
      <div className="card p-5">
        <label className="label flex items-center gap-2">
          <activeInputConfig.icon className="w-3.5 h-3.5" />
          Paste {activeInputConfig.label} Content *
        </label>
        <p className="text-xs text-slate-500 mb-3">
          The more context you provide, the more personalised the message.
        </p>
        <textarea
          className="input resize-none font-mono text-xs"
          rows={14}
          placeholder={activeInputConfig.placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleGenerate}
          disabled={loading || !input.trim()}
          className="btn-primary px-8 py-3 text-base"
        >
          {loading ? (
            <>
              <SparklesIcon className="w-4 h-4 animate-spin" />
              Writing with Claude...
            </>
          ) : (
            <>
              <SparklesIcon className="w-4 h-4" />
              Generate Messages
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="card border-red-800/50 bg-red-900/10 p-4 flex items-start gap-3">
          <AlertCircleIcon className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-400">Generation failed</p>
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
          {/* Context card */}
          <div className="card p-4 bg-brand-900/10 border-brand-800/40">
            <div className="flex items-start gap-3">
              <LightbulbIcon className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap gap-3">
                  {result.context.companyOrPerson && (
                    <div className="text-sm">
                      <span className="text-slate-500 text-xs">Target: </span>
                      <span className="text-slate-200 font-medium">{result.context.companyOrPerson}</span>
                    </div>
                  )}
                  {result.context.role && (
                    <div className="text-sm">
                      <span className="text-slate-500 text-xs">Role: </span>
                      <span className="text-slate-200 font-medium">{result.context.role}</span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-brand-400/80">
                  <span className="font-medium">Key hook:</span> {result.context.keyHook}
                </p>
              </div>
            </div>
          </div>

          {/* Variant selector */}
          <div className="flex gap-2.5 flex-wrap">
            {result.variants.map((v, i) => (
              <button
                key={i}
                onClick={() => setSelectedVariant(i)}
                className={cn(
                  'px-3 py-2 rounded-xl text-xs font-medium border transition-all',
                  selectedVariant === i
                    ? (TONE_BADGE_COLORS[v.tone] || 'bg-brand-900/40 text-brand-400 border-brand-700/50')
                    : 'bg-slate-800/60 text-slate-500 border-slate-700/50 hover:text-slate-300'
                )}
              >
                {v.tone}
                <span className="ml-1.5 opacity-60">{v.wordCount}w</span>
              </button>
            ))}
          </div>

          {/* Selected variant */}
          {currentVariant && (
            <div className={cn('card p-5 border', TONE_COLORS[currentVariant.tone] || 'border-slate-700')}>
              {messageType === 'email' && currentVariant.subject && (
                <div className="mb-4 pb-4 border-b border-slate-800">
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1.5 font-medium">Subject</p>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-200">{currentVariant.subject}</p>
                    <CopyButton text={currentVariant.subject} />
                  </div>
                </div>
              )}

              <div className="flex items-start justify-between gap-3 mb-3">
                <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Message</p>
                <CopyButton text={currentVariant.message} />
              </div>

              <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {currentVariant.message}
                </p>
              </div>

              <div className="mt-3 flex items-start gap-2">
                <ArrowRightIcon className="w-3.5 h-3.5 text-slate-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-600 italic">{currentVariant.why}</p>
              </div>
            </div>
          )}

          {/* Follow-up */}
          {result.followUpLine && (
            <div className="card p-4 bg-slate-800/30">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <MessageSquareIcon className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1.5">
                      1-week follow-up
                    </p>
                    <p className="text-sm text-slate-300 leading-relaxed">{result.followUpLine}</p>
                  </div>
                </div>
                <CopyButton text={result.followUpLine} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
