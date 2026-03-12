'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BriefcaseIcon, SparklesIcon, MessageSquareIcon, LayoutDashboardIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  {
    href: '/tracker',
    label: 'Tracker',
    icon: BriefcaseIcon,
    description: 'Kanban board',
  },
  {
    href: '/cv-tailor',
    label: 'CV Tailor',
    icon: SparklesIcon,
    description: 'AI keyword analysis',
  },
  {
    href: '/outreach',
    label: 'Outreach',
    icon: MessageSquareIcon,
    description: 'Cold message generator',
  },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <aside className="w-[220px] flex-shrink-0 flex flex-col h-full bg-slate-900/70 border-r border-slate-800 backdrop-blur-sm">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center shadow-lg shadow-brand-900/40">
            <LayoutDashboardIcon className="w-4 h-4 text-white" strokeWidth={2} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100 leading-none">JobOS</p>
            <p className="text-[10px] text-slate-500 mt-0.5 leading-none">Command Centre</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon, description }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group',
                active
                  ? 'bg-brand-600/20 text-brand-300 border border-brand-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
              )}
            >
              <Icon
                className={cn(
                  'w-4 h-4 flex-shrink-0 transition-colors',
                  active ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300'
                )}
                strokeWidth={active ? 2.5 : 2}
              />
              <div className="min-w-0">
                <p className="font-medium leading-none">{label}</p>
                <p className={cn('text-[10px] mt-0.5 leading-none truncate',
                  active ? 'text-brand-400/70' : 'text-slate-600'
                )}>
                  {description}
                </p>
              </div>
              {active && (
                <div className="ml-auto w-1 h-1 rounded-full bg-brand-400" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            R
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-300 truncate">Raian</p>
            <p className="text-[10px] text-slate-600 truncate">AI Engineer</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
