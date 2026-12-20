import { useState } from 'react'
import { Zap, Link2, CheckCircle2, ArrowRight, Code2, ShieldAlert, ChevronDown, ChevronUp } from 'lucide-react'
import {
  ACTION_TYPES,
  type LensMode,
  type OntologyLink,
  type OntologyObject,
  type PropertyMutation,
} from '../data/ontologyData'

interface ObjectExplorerViewProps {
  objects: Record<string, OntologyObject>
  links: OntologyLink[]
  selectedObjectId: string
  onSelectObject: (objectId: string) => void
  kineticMode: boolean
  onToggleKinetic: () => void
  lensMode: LensMode
  onExecuteAction: (actionId: string) => void
  isExecuting: boolean
  latestMutationsByObject: Record<string, Record<string, PropertyMutation>>
  onGoToLens: () => void
}

export function ObjectExplorerView({
  objects,
  links,
  selectedObjectId,
  onSelectObject,
  kineticMode,
  onToggleKinetic,
  lensMode,
  onExecuteAction,
  isExecuting,
  latestMutationsByObject,
  onGoToLens,
}: ObjectExplorerViewProps) {
  const [expandedCodeId, setExpandedCodeId] = useState<string | null>(null)

  const visibleObjects = Object.values(objects).filter(
    (obj) => lensMode === 'crisis' || obj.layer === 'core'
  )
  const selectedObj = objects[selectedObjectId] ?? objects['SHP-4402']

  const outgoingLinks = links.filter(
    (l) => l.sourceId === selectedObj.id && (lensMode === 'crisis' || l.layer === 'core')
  )
  const incomingLinks = links.filter(
    (l) => l.targetId === selectedObj.id && (lensMode === 'crisis' || l.layer === 'core')
  )

  const relatedActions = ACTION_TYPES.filter(
    (act) =>
      (act.lensAvailability === 'both' || lensMode === 'crisis') &&
      (act.ownerObjectId === selectedObj.id || act.targetTypes.includes(selectedObj.type))
  ).sort((a, b) => (a.ownerObjectId === selectedObj.id ? -1 : b.ownerObjectId === selectedObj.id ? 1 : 0))

  const objectMutations = latestMutationsByObject[selectedObj.id] ?? {}

  return (
    <div className="flex flex-col gap-6 px-6 py-7 sm:px-7">
      {/* Header */}
      <div>
        <span className="inline-flex items-center rounded-full bg-[#ebe5d8] px-3 py-1 font-mono text-[10.5px] font-medium text-[#4b5563]">
          Step 2 of 3 · The Kinetic Layer
        </span>
        <h1 className="mt-3 font-display text-[38px] leading-[1.02] font-bold tracking-[-0.03em] text-[#161b22] sm:text-[44px]">
          Make It Act.
        </h1>
        <p className="mt-3 text-[15px] leading-[1.58] text-[#374151]">
          A normal data chart just sits there and shows problems. Flip on <strong>Live Controls</strong> below to attach real action buttons right onto this map.
        </p>
      </div>

      {/* Prominent Friendly Sliding Toggle for Kinetic Layer */}
      <button
        type="button"
        onClick={onToggleKinetic}
        role="switch"
        aria-checked={kineticMode}
        className={`flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition-all ${
          kineticMode
            ? 'bg-[#161b22] text-[#f5f1e8] shadow-md ring-2 ring-[#e34234]'
            : 'paper-card text-[#161b22] ring-1 ring-[#d9d1c1] hover:ring-[#161b22]'
        }`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
              kineticMode ? 'bg-[#e34234] text-[#ffffff]' : 'bg-[#ebe5d8] text-[#161b22]'
            }`}
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <div className="font-display text-[14.5px] font-bold">
              {kineticMode ? 'Live Controls are ON' : 'Turn on Live Controls'}
            </div>
            <div className={`text-[12px] ${kineticMode ? 'text-[#b5bfcc]' : 'text-[#4b5563]'}`}>
              {kineticMode
                ? 'Press any action button below and watch the map update.'
                : 'Right now this is read-only — just like a dashboard.'}
            </div>
          </div>
        </div>

        <span
          className={`relative flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
            kineticMode ? 'bg-[#e34234]' : 'bg-[#cfc6b5]'
          }`}
        >
          <span
            className={`h-5 w-5 rounded-full bg-[#fcfaf5] shadow-sm transition-transform ${
              kineticMode ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </span>
      </button>

      {/* Human-Named Object Picker Pills */}
      <div>
        <div className="mb-2 text-[11.5px] font-medium text-[#4b5563]">
          Pick any card to inspect
        </div>
        <div className="flex flex-wrap gap-1.5">
          {visibleObjects.map((obj) => {
            const isSelected = obj.id === selectedObj.id
            const isCrisis = obj.layer === 'crisis'
            return (
              <button
                key={obj.id}
                type="button"
                onClick={() => onSelectObject(obj.id)}
                className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-all ${
                  isSelected
                    ? isCrisis
                      ? 'bg-[#c42e20] text-[#ffffff]'
                      : 'bg-[#161b22] text-[#f5f1e8]'
                    : isCrisis
                      ? 'bg-[#e34234]/12 text-[#b32619] hover:bg-[#e34234]/20'
                      : 'bg-[#ebe5d8] text-[#161b22] hover:bg-[#dfd7c7]'
                }`}
              >
                {obj.title}
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected Object Story Card (Airy, No Nested Box Clutter) */}
      <div className="paper-card overflow-hidden rounded-2xl ring-1 ring-[#d9d1c1]">
        <div
          className={`px-5 py-4 ${
            selectedObj.layer === 'crisis'
              ? 'bg-[#221617] text-[#f5f1e8]'
              : 'bg-[#ebe5d8]/70 text-[#161b22]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span
                className={`font-mono text-[10px] font-medium ${
                  selectedObj.layer === 'crisis' ? 'text-[#ff7e70]' : 'text-[#5b6573]'
                }`}
              >
                Object Type: {selectedObj.type}
              </span>
              <h2 className="mt-0.5 font-display text-[22px] leading-tight font-bold tracking-[-0.02em]">
                {selectedObj.title}
              </h2>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ${
                selectedObj.statusTone === 'risk'
                  ? 'bg-[#e34234]/14 text-[#b32619]'
                  : selectedObj.statusTone === 'hold'
                    ? 'bg-[#c42e20] text-[#ffffff]'
                    : selectedObj.statusTone === 'resolved'
                      ? selectedObj.layer === 'crisis'
                        ? 'bg-[#f5f1e8]/18 text-[#f5f1e8]'
                        : 'bg-[#161b22] text-[#f5f1e8]'
                      : 'bg-[#fcfaf5] text-[#4b5563]'
              }`}
            >
              {selectedObj.status}
            </span>
          </div>

          <p
            className={`mt-2.5 text-[13.5px] leading-[1.55] ${
              selectedObj.layer === 'crisis' ? 'text-[#d9dee6]' : 'text-[#2e3640]'
            }`}
          >
            {selectedObj.story}
          </p>
        </div>

        {/* Clean Facts (Properties) */}
        <div className="px-5 py-4">
          <div className="mb-2 text-[11px] font-semibold tracking-[0.02em] text-[#4b5563]">
            Facts about this <span className="font-mono font-normal">(Properties)</span>
          </div>
          <dl className="divide-y divide-[#ece6d9]">
            {selectedObj.properties.map((prop) => {
              const mut = objectMutations[prop.key]
              return (
                <div
                  key={prop.key}
                  className={`flex flex-wrap items-center justify-between gap-2 py-2 text-[13px] ${
                    mut ? 'delta-arrive -mx-2 rounded-lg px-2' : ''
                  }`}
                >
                  <dt className="text-[#4b5563]">{prop.plainLabel}</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#161b22] tabular-nums">
                    {mut && (
                      <span className="text-[12px] text-[#6b7280] line-through">{mut.before}</span>
                    )}
                    <span className={mut ? 'font-bold text-[#b32619]' : ''}>{prop.value}</span>
                  </dd>
                </div>
              )
            })}
          </dl>
        </div>

        {/* Connected Things (Links) */}
        <div className="border-t border-[#ece6d9] px-5 py-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.02em] text-[#4b5563]">
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Connected to <span className="font-mono font-normal">(Links)</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {outgoingLinks.map((lnk) => {
              const target = objects[lnk.targetId]
              if (!target) return null
              return (
                <button
                  key={lnk.id}
                  type="button"
                  onClick={() => onSelectObject(target.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f0eadf] px-3 py-1.5 text-[12px] text-[#161b22] transition-colors hover:bg-[#161b22] hover:text-[#f5f1e8]"
                >
                  <span className="opacity-70">{lnk.plainPhrase}</span>
                  <span className="font-semibold">{target.title}</span>
                  <ArrowRight className="h-3 w-3 opacity-60" aria-hidden="true" />
                </button>
              )
            })}
            {incomingLinks.map((lnk) => {
              const source = objects[lnk.sourceId]
              if (!source) return null
              return (
                <button
                  key={lnk.id}
                  type="button"
                  onClick={() => onSelectObject(source.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f0eadf] px-3 py-1.5 text-[12px] text-[#161b22] transition-colors hover:bg-[#161b22] hover:text-[#f5f1e8]"
                >
                  <span className="font-semibold">{source.title}</span>
                  <span className="opacity-70">{lnk.plainPhrase} this</span>
                  <ArrowRight className="h-3 w-3 opacity-60" aria-hidden="true" />
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Action Buttons Section */}
      {kineticMode && (
        <div className="space-y-3">
          <div className="text-[12px] font-semibold text-[#161b22]">
            Available actions <span className="font-mono font-normal text-[#4b5563]">(Action Types)</span>
          </div>

          {relatedActions.map((act) => {
            const completed = act.isCompleted(objects, lensMode)
            const blockedMsg = act.blockedReason ? act.blockedReason(objects, lensMode) : null
            const impactItems = act.previewImpact(objects, lensMode)
            const showCode = expandedCodeId === act.id

            return (
              <div
                key={act.id}
                className="paper-card rounded-2xl p-4 ring-1 ring-[#d9d1c1]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] font-medium text-[#b32619]">
                      {act.actionTypeId}
                    </div>
                    <h3 className="mt-0.5 font-display text-[16.5px] font-bold text-[#161b22]">
                      {act.label}
                    </h3>
                  </div>
                </div>

                <p className="mt-1.5 text-[13px] leading-[1.5] text-[#374151]">
                  {act.plainSummary}
                </p>

                {/* Plain-English ripple effect preview */}
                <div className="mt-3 rounded-xl bg-[#f2ede2] px-3.5 py-2.5">
                  <div className="mb-1 text-[11px] font-semibold text-[#4b5563]">
                    Clicking this automatically updates:
                  </div>
                  <ul className="space-y-1 text-[12px] text-[#161b22]">
                    {impactItems.map((imp) => (
                      <li key={imp.objectId} className="flex items-start gap-1.5">
                        <span className="mt-0.5 font-bold text-[#b32619]">•</span>
                        <span>
                          <strong>{imp.objectTitle}:</strong> {imp.summary}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {blockedMsg && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#e34234]/10 p-3 text-[12px] text-[#b32619]">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{blockedMsg}</span>
                  </div>
                )}

                <div className="mt-3.5 flex flex-col gap-2">
                  {completed ? (
                    <div className="flex items-center justify-center gap-2 rounded-xl bg-[#161b22] px-4 py-2.5 text-[13px] font-semibold text-[#f5f1e8]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Done — connected cards updated!
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isExecuting || Boolean(blockedMsg)}
                      onClick={() => onExecuteAction(act.id)}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-[13.5px] font-semibold transition-all ${
                        blockedMsg
                          ? 'cursor-not-allowed bg-[#ebe5d8] text-[#5b6573]'
                          : 'bg-[#c42e20] text-[#ffffff] shadow-sm hover:-translate-y-0.5 hover:bg-[#b32619]'
                      }`}
                    >
                      <Zap className="h-4 w-4" aria-hidden="true" />
                      {isExecuting ? 'Updating connected cards…' : act.label}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setExpandedCodeId(showCode ? null : act.id)}
                    className="flex items-center justify-center gap-1.5 rounded-lg py-1 font-mono text-[10.5px] text-[#4b5563] hover:text-[#161b22]"
                    aria-expanded={showCode}
                  >
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Under the hood (Function)</span>
                    {showCode ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  </button>

                  {showCode && (
                    <pre className="editorial-scroll overflow-x-auto rounded-xl bg-[#0e131a] p-3.5 font-mono text-[11px] leading-relaxed text-[#f5f1e8]">
                      <code>{act.functionSnippet}</code>
                    </pre>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Next Lesson Button */}
      <button
        type="button"
        onClick={onGoToLens}
        className="flex items-center justify-between rounded-2xl bg-[#161b22] px-5 py-4 text-left text-[#f5f1e8] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#c42e20]"
      >
        <div>
          <div className="font-mono text-[10px] tracking-[0.04em] text-[#f5f1e8]/75">
            Next · Step 3 of 3
          </div>
          <div className="mt-0.5 font-display text-[15px] font-bold">
            Why it’s a lens, not a Digital Twin
          </div>
        </div>
        <ArrowRight className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
      </button>
    </div>
  )
}
