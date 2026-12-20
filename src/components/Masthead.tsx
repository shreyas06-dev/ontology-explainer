import { RotateCcw, CheckCircle2 } from 'lucide-react'
import type { ViewId, LensMode } from '../data/ontologyData'

interface MastheadProps {
  activeView: ViewId
  onChangeView: (view: ViewId) => void
  lensMode: LensMode
  auditCount: number
  onToggleAudit: () => void
  onReset: () => void
  progress: {
    semanticExplored: boolean
    actionExecuted: boolean
    crisisExplored: boolean
  }
}

const VIEWS: Array<{ id: ViewId; num: string; label: string; shortLabel: string }> = [
  { id: 'reality', num: '1', label: 'Messy Data → Clear Map', shortLabel: '1. Map' },
  { id: 'explorer', num: '2', label: 'Make It Act', shortLabel: '2. Actions' },
  { id: 'lens', num: '3', label: 'Digital Twin vs. Lens', shortLabel: '3. Lens' },
]

export function Masthead({
  activeView,
  onChangeView,
  lensMode,
  auditCount,
  onToggleAudit,
  onReset,
  progress,
}: MastheadProps) {
  const completedSteps = [
    progress.semanticExplored,
    progress.actionExecuted,
    progress.crisisExplored,
  ].filter(Boolean).length

  return (
    <header
      className="reveal-stagger sticky top-0 z-30 shrink-0 border-b border-[#253041] bg-[#0e131a]/95 backdrop-blur-md"
      style={{ animationDelay: '0ms' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6 lg:flex-nowrap">
        {/* Brand mark */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f5f1e8] text-[#0e131a] shadow-sm">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <circle cx="6.5" cy="7" r="3" />
              <circle cx="17.5" cy="17" r="3" />
              <path d="M9.5 7 C14 7, 10 17, 14.5 17" />
              <circle cx="17.5" cy="7" r="2.2" fill="#e34234" stroke="none" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="block font-display text-[14px] font-bold tracking-[-0.01em] whitespace-nowrap text-[#f5f1e8]">
              Understanding Ontology
            </span>
            <span className="block truncate font-mono text-[10px] text-[#b5bfcc]">
              Interactive guide · {lensMode === 'crisis' ? 'Crisis Day' : 'Normal Day'}
            </span>
          </div>
        </div>

        {/* Soft pill segmented navigation */}
        <nav
          aria-label="Lesson steps"
          className="order-3 flex w-full shrink-0 items-center gap-1 rounded-full bg-[#151c26] p-1 ring-1 ring-[#283344] lg:order-2 lg:w-auto"
        >
          {VIEWS.map((view) => {
            const isActive = activeView === view.id
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => onChangeView(view.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 font-display text-[12px] font-medium whitespace-nowrap transition-all lg:flex-initial lg:px-4 ${
                  isActive
                    ? 'bg-[#f5f1e8] text-[#161b22] shadow-sm'
                    : 'text-[#b5bfcc] hover:bg-[#1f2937] hover:text-[#f5f1e8]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span
                  className={`hidden h-4 w-4 items-center justify-center rounded-full font-mono text-[10px] font-semibold xl:flex ${
                    isActive ? 'bg-[#161b22] text-[#f5f1e8]' : 'bg-[#283344] text-[#b5bfcc]'
                  }`}
                >
                  {view.num}
                </span>
                <span className="hidden xl:inline">{view.label}</span>
                <span className="xl:hidden">{view.shortLabel}</span>
              </button>
            )
          })}
        </nav>

        {/* Right utilities */}
        <div className="order-2 flex shrink-0 items-center gap-2 lg:order-3">
          <div
            className="hidden items-center gap-1.5 rounded-full bg-[#151c26] px-2.5 py-1.5 font-mono text-[10.5px] whitespace-nowrap text-[#b5bfcc] ring-1 ring-[#283344] sm:flex"
            title="Lesson ideas explored"
          >
            <CheckCircle2 className={`h-3.5 w-3.5 ${completedSteps === 3 ? 'text-[#ff7e70]' : 'text-[#f5f1e8]'}`} aria-hidden="true" />
            <span className="tabular-nums text-[#f5f1e8]">{completedSteps}/3</span>
          </div>

          <button
            type="button"
            onClick={onToggleAudit}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10.5px] font-medium whitespace-nowrap transition-colors ${
              auditCount > 0
                ? 'bg-[#c42e20] text-[#ffffff] hover:bg-[#b32619]'
                : 'bg-[#151c26] text-[#f5f1e8] ring-1 ring-[#283344] hover:ring-[#f5f1e8]/50'
            }`}
          >
            <span>Changes</span>
            <span className="tabular-nums opacity-90">{auditCount}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#151c26] text-[#b5bfcc] ring-1 ring-[#283344] transition-colors hover:text-[#f5f1e8] hover:ring-[#f5f1e8]/50"
            title="Reset demo back to start"
            aria-label="Reset demo"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}
