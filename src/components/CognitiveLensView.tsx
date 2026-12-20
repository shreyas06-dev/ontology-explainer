import { ShieldAlert, Sun, Zap, CheckCircle2, ArrowRight } from 'lucide-react'
import {
  ACTION_TYPES,
  DIGITAL_TWIN_VS_ONTOLOGY,
  type LensMode,
  type OntologyObject,
} from '../data/ontologyData'

interface CognitiveLensViewProps {
  lensMode: LensMode
  onChangeLens: (mode: LensMode) => void
  objects: Record<string, OntologyObject>
  onExecuteAction: (actionId: string) => void
  isExecuting: boolean
  onInspectObject: (objectId: string) => void
  stats: {
    actionsRun: number
    objectsMutated: number
    propertiesPatched: number
  }
  progress: {
    semanticExplored: boolean
    actionExecuted: boolean
    crisisExplored: boolean
  }
}

export function CognitiveLensView({
  lensMode,
  onChangeLens,
  objects,
  onExecuteAction,
  isExecuting,
  onInspectObject,
  stats,
  progress,
}: CognitiveLensViewProps) {
  const isCrisis = lensMode === 'crisis'
  const rerouteDone = ACTION_TYPES[0].isCompleted(objects, lensMode)
  const swapDone = ACTION_TYPES[1].isCompleted(objects, lensMode)

  return (
    <div className="flex flex-col gap-6 px-6 py-7 sm:px-7">
      {/* Header */}
      <div>
        <span className="inline-flex items-center rounded-full bg-[#ebe5d8] px-3 py-1 font-mono text-[10.5px] font-medium text-[#4b5563]">
          Step 3 of 3 · Cognitive Lens
        </span>
        <h1 className="mt-3 font-display text-[38px] leading-[1.02] font-bold tracking-[-0.03em] text-[#161b22] sm:text-[44px]">
          Same World.
          <br />
          <span className="text-[#4b5563]">New Lens.</span>
        </h1>
        <p className="mt-3 text-[15px] leading-[1.58] text-[#374151]">
          Nothing in the physical world moved. Flip between a <strong>Normal Day</strong> and a <strong>Crisis Day</strong> to see how the Ontology puts on different glasses — surfacing hidden dangers a fixed map misses.
        </p>
      </div>

      {/* Rounded Soft Scenario Switch */}
      <div
        role="group"
        aria-label="Scenario switcher"
        className="grid grid-cols-1 gap-2 rounded-2xl bg-[#ebe5d8] p-1.5 sm:grid-cols-2"
      >
        <button
          type="button"
          onClick={() => onChangeLens('peacetime')}
          aria-pressed={!isCrisis}
          className={`flex flex-col items-start rounded-xl p-3.5 text-left transition-all ${
            !isCrisis
              ? 'bg-[#161b22] text-[#f5f1e8] shadow-sm'
              : 'text-[#161b22] hover:bg-[#fcfaf5]/70'
          }`}
        >
          <span className="flex items-center gap-1.5 text-[11px] font-medium opacity-80">
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            Normal Day
          </span>
          <span className="mt-0.5 font-display text-[15px] font-bold">Peacetime</span>
          <span className={`text-[11px] ${!isCrisis ? 'text-[#b5bfcc]' : 'text-[#4b5563]'}`}>
            Focus: cost &amp; delivery dates
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChangeLens('crisis')}
          aria-pressed={isCrisis}
          className={`flex flex-col items-start rounded-xl p-3.5 text-left transition-all ${
            isCrisis
              ? 'bg-[#c42e20] text-[#ffffff] shadow-sm'
              : 'text-[#161b22] hover:bg-[#fcfaf5]/70'
          }`}
        >
          <span className="flex items-center gap-1.5 text-[11px] font-medium opacity-90">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            Crisis Day
          </span>
          <span className="mt-0.5 font-display text-[15px] font-bold">Crisis Mode</span>
          <span className={`text-[11px] ${isCrisis ? 'text-[#f5f1e8]/90' : 'text-[#b32619]'}`}>
            Focus: dangers &amp; rules
          </span>
        </button>
      </div>

      {/* Physical Reality Didn't Change Reminder */}
      <div className="rounded-xl bg-[#ebe5d8]/75 px-4 py-3 text-[12.5px] text-[#374151]">
        <strong className="text-[#161b22]">Same real world:</strong> Ship Meridian is in the exact same spot on the ocean, and Vektor Group always owned 38% of Apex Metals. Only the <em>questions we ask</em> changed.
      </div>

      {/* 3 Newly Surfaced Dangers */}
      <div className="paper-card rounded-2xl p-4 ring-1 ring-[#d9d1c1]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[13px] font-bold text-[#161b22]">
            {isCrisis ? '3 hidden dangers just appeared' : 'Hidden until you switch to Crisis Mode'}
          </h2>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] font-semibold ${
              isCrisis ? 'bg-[#e34234]/15 text-[#b32619]' : 'bg-[#ebe5d8] text-[#5b6573]'
            }`}
          >
            {isCrisis ? 'VISIBLE' : 'HIDDEN'}
          </span>
        </div>

        <div className="space-y-2">
          {[
            {
              id: 'CNZ-07',
              title: 'Danger Sea Zone',
              tech: 'ConflictZone',
              desc: 'Our ship is sailing right through an unsafe area.',
            },
            {
              id: 'SAN-302',
              title: 'Flagged Owner',
              tech: 'SanctionedEntity',
              desc: 'Vektor Group owns 38% of our main vendor, Apex Metals.',
            },
            {
              id: 'HLD-910',
              title: 'Customs Freeze',
              tech: 'ComplianceHold',
              desc: 'Stops our order from leaving port until we switch vendors.',
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (!isCrisis) onChangeLens('crisis')
                onInspectObject(item.id)
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                isCrisis
                  ? 'bg-[#e34234]/8 text-[#161b22] hover:bg-[#e34234]/14'
                  : 'bg-[#f4f0e6] text-[#4b5563] hover:bg-[#ebe5d8]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[13px] font-bold ${isCrisis ? 'text-[#b32619]' : 'text-[#161b22]'}`}>
                    {item.title}
                  </span>
                  <span className="font-mono text-[10px] opacity-70">{item.tech}</span>
                </div>
                <p className="text-[12px] leading-snug text-[#4b5563]">{item.desc}</p>
              </div>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
            </button>
          ))}
        </div>

        {isCrisis && (
          <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[#ece6d9] pt-3.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={rerouteDone || isExecuting}
              onClick={() => onExecuteAction('reroute_shipment')}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition-all ${
                rerouteDone
                  ? 'bg-[#161b22] text-[#f5f1e8]'
                  : 'bg-[#c42e20] text-[#ffffff] hover:bg-[#b32619]'
              }`}
            >
              {rerouteDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}
              {rerouteDone ? 'Route safe' : 'Fly around danger'}
            </button>

            <button
              type="button"
              disabled={swapDone || isExecuting}
              onClick={() => onExecuteAction('swap_backup_supplier')}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition-all ${
                swapDone
                  ? 'bg-[#161b22] text-[#f5f1e8]'
                  : 'bg-[#c42e20] text-[#ffffff] hover:bg-[#b32619]'
              }`}
            >
              {swapDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}
              {swapDone ? 'Freeze lifted' : 'Switch vendor'}
            </button>
          </div>
        )}
      </div>

      {/* Crystal-Clear Digital Twin vs Ontology Takeaway */}
      <div className="overflow-hidden rounded-2xl bg-[#161b22] text-[#f5f1e8] shadow-sm">
        <div className="px-5 pt-4 pb-3">
          <div className="font-mono text-[10px] tracking-[0.04em] text-[#ff7e70]">
            The big takeaway
          </div>
          <h2 className="mt-0.5 font-display text-[18px] font-bold">
            Digital Twin vs. Ontology
          </h2>
        </div>

        <div className="divide-y divide-[#253041]">
          {DIGITAL_TWIN_VS_ONTOLOGY.map((row) => (
            <div key={row.topic} className="space-y-2 px-5 py-3.5">
              <div className="text-[11px] font-semibold text-[#b5bfcc]">
                {row.topic}
              </div>
              <div className="grid grid-cols-1 gap-2.5 text-[12.5px] leading-snug sm:grid-cols-2">
                <div className="rounded-xl bg-[#1e2734] p-2.5 text-[#c7d0dc]">
                  <span className="mb-0.5 block font-mono text-[9.5px] text-[#98a4b5]">
                    DIGITAL TWIN
                  </span>
                  {row.twin}
                </div>
                <div className="rounded-xl bg-[#c42e20]/20 p-2.5 text-[#f5f1e8] ring-1 ring-[#e34234]/40">
                  <span className="mb-0.5 block font-mono text-[9.5px] font-semibold text-[#ff9a8f]">
                    ONTOLOGY
                  </span>
                  {row.ontology}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 border-t border-[#253041] bg-[#0e131a]/60 px-5 py-3 text-center font-mono">
          <div>
            <div className="text-[18px] font-bold tabular-nums">{stats.actionsRun}</div>
            <div className="text-[9.5px] text-[#b5bfcc]">actions clicked</div>
          </div>
          <div>
            <div className="text-[18px] font-bold tabular-nums">{stats.objectsMutated}</div>
            <div className="text-[9.5px] text-[#b5bfcc]">cards updated</div>
          </div>
          <div>
            <div className="text-[18px] font-bold text-[#ff7e70] tabular-nums">{stats.propertiesPatched}</div>
            <div className="text-[9.5px] text-[#b5bfcc]">facts changed</div>
          </div>
        </div>
      </div>

      {/* Simple Progress Summary */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: '1. Explored Map', done: progress.semanticExplored },
          { label: '2. Pressed Action', done: progress.actionExecuted },
          { label: '3. Tried Crisis Lens', done: progress.crisisExplored },
        ].map((chk) => (
          <span
            key={chk.label}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium ${
              chk.done
                ? 'bg-[#161b22] text-[#f5f1e8]'
                : 'bg-[#ebe5d8] text-[#5b6573]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {chk.label}
          </span>
        ))}
      </div>
    </div>
  )
}
