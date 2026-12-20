import { X, RotateCcw, ArrowRight } from 'lucide-react'
import type { AuditEntry } from '../data/ontologyData'

interface AuditDrawerProps {
  open: boolean
  entries: AuditEntry[]
  onClose: () => void
  onUndoLast: () => void
  onClearReset: () => void
}

export function AuditDrawer({ open, entries, onClose, onUndoLast, onClearReset }: AuditDrawerProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0e131a]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-drawer-title"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#f5f1e8] text-[#161b22] shadow-2xl sm:rounded-l-3xl">
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <div>
            <p className="font-mono text-[10.5px] font-medium text-[#b32619]">
              Automatic Change Log
            </p>
            <h2 id="audit-drawer-title" className="font-display text-[20px] font-bold">
              What just updated
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ebe5d8] text-[#161b22] hover:bg-[#161b22] hover:text-[#f5f1e8]"
            aria-label="Close change log"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-[#e2dacb] px-6 pb-3 text-[12px]">
          <span className="text-[#4b5563] tabular-nums">
            {entries.length} {entries.length === 1 ? 'action' : 'actions'} taken
          </span>
          {entries.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onUndoLast}
                className="flex items-center gap-1 rounded-full bg-[#fcfaf5] px-3 py-1 font-medium ring-1 ring-[#d9d1c1] hover:ring-[#161b22]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Undo last
              </button>
              <button
                type="button"
                onClick={onClearReset}
                className="rounded-full px-2.5 py-1 text-[#4b5563] hover:text-[#b32619]"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        <div className="editorial-scroll-paper flex-1 space-y-4 overflow-y-auto p-6">
          {entries.length === 0 ? (
            <div className="rounded-2xl bg-[#ebe5d8]/70 p-6 text-center">
              <p className="font-display text-[15px] font-bold">No changes yet</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#4b5563]">
                Go to <strong>Step 2 (Make It Act)</strong>, turn on Live Controls, and press an action button to see every connected update recorded here.
              </p>
            </div>
          ) : (
            entries.map((entry) => (
              <article key={entry.id} className="paper-card rounded-2xl p-4 ring-1 ring-[#d9d1c1]">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#5b6573]">
                  <span className="font-semibold text-[#b32619]">{entry.actionLabel}</span>
                  <span>{entry.timestamp}</span>
                </div>
                <h3 className="mt-1 font-display text-[15px] font-bold text-[#161b22]">
                  {entry.headline}
                </h3>
                <p className="mt-0.5 text-[12.5px] text-[#4b5563]">{entry.summary}</p>

                <div className="mt-3 divide-y divide-[#ece6d9] rounded-xl bg-[#f4efe5] px-3">
                  {entry.mutations.map((m, i) => (
                    <div
                      key={`${m.objectId}-${m.propertyKey}-${i}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-2 text-[12px]"
                    >
                      <span className="text-[#374151]">
                        <strong>{m.objectTitle}</strong> · {m.propertyLabel}
                      </span>
                      <span className="flex items-center gap-1.5 tabular-nums">
                        <span className="text-[#6b7280] line-through">{m.before}</span>
                        <ArrowRight className="h-3 w-3 text-[#b32619]" aria-hidden="true" />
                        <span className="font-semibold text-[#b32619]">{m.after}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
