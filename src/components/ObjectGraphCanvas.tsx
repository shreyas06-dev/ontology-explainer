import { Zap, ShieldAlert, RotateCcw } from 'lucide-react'
import {
  GRAPH_DIMENSIONS,
  type AuditEntry,
  type LensMode,
  type OntologyLink,
  type OntologyObject,
} from '../data/ontologyData'

interface ObjectGraphCanvasProps {
  objects: Record<string, OntologyObject>
  links: OntologyLink[]
  selectedObjectId: string | null
  highlightedObjectIds: string[]
  flashingObjectIds: string[]
  pulsingLinkIds: string[]
  semanticOverlay: boolean
  onToggleSemantic: () => void
  kineticMode: boolean
  lensMode: LensMode
  onSelectObject: (objectId: string) => void
  actionCountsByObject: Record<string, number>
  latestAudit: AuditEntry | null
  onOpenAudit: () => void
  onUndoLast: () => void
  recentDeltasByObject: Record<string, string>
}

function getCurvedEdge(
  link: OntologyLink,
  objects: Record<string, OntologyObject>
): { d: string; labelX: number; labelY: number } {
  const src = objects[link.sourceId]
  const tgt = objects[link.targetId]
  if (!src || !tgt) return { d: '', labelX: 0, labelY: 0 }

  const s = src.position
  const t = tgt.position
  const scx = s.x + s.w / 2
  const scy = s.y + s.h / 2
  const tcx = t.x + t.w / 2
  const tcy = t.y + t.h / 2

  let d = ''
  let labelX = (scx + tcx) / 2
  let labelY = (scy + tcy) / 2

  if (link.route === 'arch-top') {
    // Graceful sweeping arc from Flagged Owner across empty top corridor into Customs Freeze
    const sx = s.x + s.w
    const sy = s.y + s.h * 0.56
    const tx = t.x + t.w * 0.5
    const ty = t.y
    d = `M ${sx} ${sy} C ${sx + 130} ${sy + 95}, ${tx - 210} ${ty - 58}, ${tx} ${ty}`
    labelX = 480
    labelY = 152
  } else if (link.route === 'curve-hold') {
    // Smooth diagonal S-curve from Order #8841 up into Customs Freeze
    const sx = s.x + s.w - 28
    const sy = s.y
    const tx = t.x + 28
    const ty = t.y + t.h
    d = `M ${sx} ${sy} C ${sx + 24} ${sy - 46}, ${tx - 24} ${ty + 46}, ${tx} ${ty}`
    labelX = (sx + tx) / 2
    labelY = (sy + ty) / 2
  } else if (link.route === 'curve-left') {
    const sx = s.x + s.w
    const sy = s.y + s.h / 2
    const tx = t.x
    const ty = link.sourceId === 'SUP-108' ? t.y + 32 : t.y + t.h - 28
    const mx = (sx + tx) / 2
    d = `M ${sx} ${sy} C ${mx + 8} ${sy}, ${mx - 8} ${ty}, ${tx} ${ty}`
    labelX = mx
    labelY = (sy + ty) / 2
  } else if (link.route === 'vertical') {
    const goingDown = tcy > scy
    const sx = scx
    const sy = goingDown ? s.y + s.h : s.y
    const tx = tcx
    const ty = goingDown ? t.y : t.y + t.h
    d = `M ${sx} ${sy} L ${tx} ${ty}`
    labelX = sx
    labelY = (sy + ty) / 2
  } else {
    const goingRight = tcx > scx
    const sx = goingRight ? s.x + s.w : s.x
    const sy = scy
    const tx = goingRight ? t.x : t.x + t.w
    const ty = tcy
    d = `M ${sx} ${sy} L ${tx} ${ty}`
    labelX = (sx + tx) / 2
    labelY = (sy + ty) / 2
  }

  return {
    d,
    labelX: labelX + (link.labelOffset?.x ?? 0),
    labelY: labelY + (link.labelOffset?.y ?? 0),
  }
}

export function ObjectGraphCanvas({
  objects,
  links,
  selectedObjectId,
  highlightedObjectIds,
  flashingObjectIds,
  pulsingLinkIds,
  semanticOverlay,
  onToggleSemantic,
  kineticMode,
  lensMode,
  onSelectObject,
  actionCountsByObject,
  latestAudit,
  onOpenAudit,
  onUndoLast,
  recentDeltasByObject,
}: ObjectGraphCanvasProps) {
  const visibleObjects = Object.values(objects).filter(
    (obj) => lensMode === 'crisis' || obj.layer === 'core'
  )
  const visibleLinks = links.filter(
    (lnk) => lensMode === 'crisis' || lnk.layer === 'core'
  )

  const hasHighlightFilter = highlightedObjectIds.length > 0
  const yShift = lensMode === 'peacetime' ? 168 : 0
  const viewHeight = lensMode === 'peacetime' ? 484 : GRAPH_DIMENSIONS.height

  const mapY = (y: number) => y - yShift
  const shiftedObjects = Object.fromEntries(
    Object.entries(objects).map(([k, v]) => [
      k,
      { ...v, position: { ...v.position, y: mapY(v.position.y) } },
    ])
  )

  return (
    <section
      aria-label="Interactive Business Map"
      className="blueprint-dots relative flex min-h-[540px] flex-1 flex-col overflow-hidden"
    >
      {/* Calm floating canvas bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-2">
        <div className="flex flex-wrap items-center gap-2.5 text-[12px] text-[#b5bfcc]">
          <span className="font-display font-semibold text-[#f5f1e8]">
            Live Company Map
          </span>
          <span className="text-[#3e4c61]">·</span>
          <span className="font-mono text-[11px] tabular-nums">
            {visibleObjects.length} things, {visibleLinks.length} connections
          </span>
          {lensMode === 'crisis' && (
            <span className="rounded-full bg-[#e34234]/20 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#ff7e70] ring-1 ring-[#e34234]/40">
              Crisis Lens · +3 hidden dangers revealed
            </span>
          )}
        </div>

        {/* Clean pill toggle for Semantic schema labels */}
        <button
          type="button"
          onClick={onToggleSemantic}
          role="switch"
          aria-checked={semanticOverlay}
          className="flex items-center gap-2 rounded-full bg-[#151c26] py-1 pr-1.5 pl-3 text-[11.5px] font-medium text-[#f5f1e8] ring-1 ring-[#283344] transition-colors hover:ring-[#f5f1e8]/45"
        >
          <span>{semanticOverlay ? 'Schema labels on' : 'Show schema labels'}</span>
          <span
            className={`relative flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
              semanticOverlay ? 'bg-[#f5f1e8]' : 'bg-[#2a3647]'
            }`}
          >
            <span
              className={`h-4 w-4 rounded-full transition-transform ${
                semanticOverlay ? 'translate-x-4 bg-[#0e131a]' : 'translate-x-0 bg-[#b5bfcc]'
              }`}
            />
          </span>
        </button>
      </div>

      {/* Main Drafting Stage */}
      <div className="editorial-scroll relative flex-1 overflow-auto px-3 pb-3 sm:px-5">
        <div className="mx-auto flex min-h-full items-center justify-center">
          <div
            className="relative w-full min-w-[780px] max-w-[1090px] transition-all duration-300"
            style={{ aspectRatio: `${GRAPH_DIMENSIONS.width} / ${viewHeight}` }}
          >
            {/* Soft Column Groupings when Semantic Layer overlay is ON */}
            {semanticOverlay && (
              <div className="pointer-events-none absolute inset-0 z-0">
                {[
                  { left: '1.6%', width: '20.0%', label: 'Suppliers' },
                  { left: '27.2%', width: '20.0%', label: 'Parts & Factory' },
                  { left: '52.8%', width: '20.0%', label: 'Shipping & Orders' },
                  { left: '78.4%', width: '20.0%', label: 'Customer & Rules' },
                ].map((band) => (
                  <div
                    key={band.label}
                    className="absolute top-[1.2%] bottom-[1.4%] rounded-2xl bg-[#f5f1e8]/[0.03] ring-1 ring-dashed ring-[#f5f1e8]/20"
                    style={{ left: band.left, width: band.width }}
                  >
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 rounded-full bg-[#0e131a] px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.04em] whitespace-nowrap text-[#b5bfcc] ring-1 ring-[#283344]">
                      {band.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* SVG Smooth Curved Connections Layer */}
            <svg
              viewBox={`0 0 ${GRAPH_DIMENSIONS.width} ${viewHeight}`}
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <marker id="dot-arrow-soft" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#9aa7b8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </marker>
                <marker id="dot-arrow-bright" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#f5f1e8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </marker>
                <marker id="dot-arrow-vermilion" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#e34234" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </marker>
                <marker id="dot-arrow-dim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#465366" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </marker>
              </defs>

              {visibleLinks.map((link) => {
                const { d } = getCurvedEdge(link, shiftedObjects)
                const isPulsing = pulsingLinkIds.includes(link.id)
                const isCrisis = link.layer === 'crisis'
                const isInactive = link.active === false
                const isConnected = selectedObjectId === link.sourceId || selectedObjectId === link.targetId
                const isHighlighted =
                  hasHighlightFilter &&
                  highlightedObjectIds.includes(link.sourceId) &&
                  highlightedObjectIds.includes(link.targetId)

                const stroke = isPulsing
                  ? '#e34234'
                  : isCrisis && !isInactive
                    ? '#e34234'
                    : isHighlighted || isConnected
                      ? '#f5f1e8'
                      : isInactive
                        ? '#465366'
                        : '#8e9cb0'

                const marker = isPulsing || (isCrisis && !isInactive)
                  ? 'dot-arrow-vermilion'
                  : isInactive
                    ? 'dot-arrow-dim'
                    : isHighlighted || isConnected
                      ? 'dot-arrow-bright'
                      : 'dot-arrow-soft'

                return (
                  <g
                    key={link.id}
                    opacity={hasHighlightFilter && !isHighlighted && !isPulsing ? 0.2 : 1}
                    style={{ transition: 'opacity 220ms ease' }}
                  >
                    <path
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isPulsing ? 3.2 : isConnected || isHighlighted ? 2.2 : 1.6}
                      strokeLinecap="round"
                      strokeDasharray={isCrisis || isInactive ? '5 6' : undefined}
                      markerEnd={`url(#${marker})`}
                    />

                    {isPulsing && (
                      <>
                        <path
                          d={d}
                          fill="none"
                          stroke="#ff7e70"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          className="kinetic-edge-pulse"
                        />
                        <circle r="6" fill="#e34234" stroke="#f5f1e8" strokeWidth="2">
                          <animateMotion dur="0.72s" repeatCount="1" path={d} fill="freeze" />
                        </circle>
                      </>
                    )}
                  </g>
                )
              })}
            </svg>

            {/* Floating Rounded Parchment Index Cards */}
            <div className="absolute inset-0 z-20">
              {visibleObjects.map((obj) => {
                const isSelected = selectedObjectId === obj.id
                const isHighlighted = highlightedObjectIds.includes(obj.id)
                const isFlashing = flashingObjectIds.includes(obj.id)
                const isDimmed = hasHighlightFilter && !isHighlighted && !isFlashing
                const isCrisisObj = obj.layer === 'crisis'
                const actionCount = actionCountsByObject[obj.id] ?? 0
                const recentDelta = recentDeltasByObject[obj.id]

                const leftPct = (obj.position.x / GRAPH_DIMENSIONS.width) * 100
                const topPct = (mapY(obj.position.y) / viewHeight) * 100
                const widthPct = (obj.position.w / GRAPH_DIMENSIONS.width) * 100
                const heightPct = (obj.position.h / viewHeight) * 100

                return (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => onSelectObject(obj.id)}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${widthPct}%`,
                      height: `${heightPct}%`,
                    }}
                    className={`group absolute flex flex-col justify-between overflow-visible rounded-xl p-3 text-left transition-all duration-200 ${
                      isCrisisObj && obj.statusTone !== 'resolved'
                        ? 'card-float-crisis bg-[#221617] text-[#f5f1e8] ring-1 ring-[#e34234]/80'
                        : isCrisisObj && obj.statusTone === 'resolved'
                          ? 'card-float bg-[#18222d] text-[#f5f1e8] ring-1 ring-[#9aa7b8]/50'
                          : 'card-float bg-[#f5f1e8] text-[#161b22] hover:-translate-y-0.5 hover:bg-[#fcfaf5]'
                    } ${isSelected ? 'card-float-selected' : ''} ${
                      isHighlighted && !isSelected ? 'ring-2 ring-[#e34234] ring-offset-2 ring-offset-[#0e131a]' : ''
                    } ${isFlashing ? 'kinetic-flash' : ''} ${isDimmed ? 'opacity-25' : 'opacity-100'}`}
                    aria-pressed={isSelected}
                    aria-label={`${obj.title} (${obj.type}), ${obj.status}`}
                  >
                    {/* Kinetic Action Pill hovering cleanly above card */}
                    {kineticMode && actionCount > 0 && (
                      <span className="absolute -top-3 right-2.5 z-30 flex items-center gap-1 rounded-full bg-[#c42e20] px-2 py-0.5 font-mono text-[9px] font-semibold whitespace-nowrap text-[#ffffff] shadow-md ring-2 ring-[#0e131a]">
                        <Zap className="h-2.5 w-2.5" aria-hidden="true" />
                        {actionCount} {actionCount === 1 ? 'action' : 'actions'}
                      </span>
                    )}

                    {/* Transient delta toast pill */}
                    {recentDelta && (
                      <span className="absolute -bottom-3.5 left-2 z-40 rounded-full bg-[#0e131a] px-2 py-0.5 font-mono text-[9px] font-medium whitespace-nowrap text-[#ff7e70] ring-1 ring-[#e34234] shadow-md">
                        {recentDelta}
                      </span>
                    )}

                    {/* Top Row: Soft Category Eyebrow + Status Pill */}
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`flex min-w-0 items-center gap-1 font-mono text-[9.5px] font-medium tracking-[0.02em] ${
                          isCrisisObj ? 'text-[#ff7e70]' : 'text-[#5b6573]'
                        }`}
                      >
                        {isCrisisObj && <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />}
                        <span className="truncate">
                          {semanticOverlay ? obj.type : obj.plainType}
                        </span>
                      </span>

                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[8.5px] font-semibold whitespace-nowrap ${
                          isCrisisObj && obj.statusTone !== 'resolved'
                            ? 'bg-[#e34234]/25 text-[#ff9a8f]'
                            : obj.statusTone === 'risk'
                              ? 'bg-[#e34234]/12 text-[#b32619]'
                              : obj.statusTone === 'hold'
                                ? 'bg-[#c42e20] text-[#ffffff]'
                                : obj.statusTone === 'resolved'
                                  ? isCrisisObj
                                    ? 'bg-[#f5f1e8]/15 text-[#f5f1e8]'
                                    : 'bg-[#161b22] text-[#f5f1e8]'
                                  : 'bg-[#e6dfd1] text-[#4b5563]'
                        }`}
                      >
                        {obj.status}
                      </span>
                    </div>

                    {/* Human-First Title + Plain-English One-Liner */}
                    <div className="mt-1">
                      <div className="truncate font-display text-[14.5px] leading-tight font-bold tracking-[-0.015em]">
                        {obj.title}
                      </div>
                      <div
                        className={`mt-0.5 truncate text-[11px] leading-snug ${
                          isCrisisObj ? 'text-[#b5bfcc]' : 'text-[#4b5563]'
                        }`}
                      >
                        {semanticOverlay ? `ID: ${obj.code} · ${obj.properties.length} facts` : obj.subtitle}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Rounded Pill Link Labels Layer (always unclipped above cards) */}
            <svg
              viewBox={`0 0 ${GRAPH_DIMENSIONS.width} ${viewHeight}`}
              className="pointer-events-none absolute inset-0 z-30 h-full w-full"
              aria-hidden="true"
            >
              {visibleLinks.map((link) => {
                const { labelX, labelY } = getCurvedEdge(link, shiftedObjects)
                const isPulsing = pulsingLinkIds.includes(link.id)
                const isCrisis = link.layer === 'crisis'
                const isInactive = link.active === false
                const isConnected = selectedObjectId === link.sourceId || selectedObjectId === link.targetId
                const isHighlighted =
                  hasHighlightFilter &&
                  highlightedObjectIds.includes(link.sourceId) &&
                  highlightedObjectIds.includes(link.targetId)

                const labelText = semanticOverlay ? link.plainCardinality : link.label
                const pillWidth = Math.max(labelText.length * 5.8 + 16, 52)

                return (
                  <g
                    key={`lbl-${link.id}`}
                    transform={`translate(${labelX}, ${labelY})`}
                    opacity={hasHighlightFilter && !isHighlighted && !isPulsing ? 0.2 : 1}
                    style={{ transition: 'opacity 220ms ease' }}
                  >
                    <rect
                      x={-pillWidth / 2}
                      y={-10}
                      width={pillWidth}
                      height={20}
                      rx={10}
                      ry={10}
                      fill="#121821"
                      stroke={
                        isPulsing || (isCrisis && !isInactive)
                          ? '#e34234'
                          : semanticOverlay
                            ? '#f5f1e8'
                            : '#2b384a'
                      }
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill={isCrisis && !isInactive ? '#ff8b7e' : isInactive ? '#8e99aa' : '#f5f1e8'}
                      style={{
                        fontFamily: '"IBM Plex Mono", monospace',
                        fontSize: '9px',
                        fontWeight: isConnected || isPulsing ? 600 : 500,
                      }}
                    >
                      {labelText}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Gentle bottom caption / live update bar */}
      <div className="border-t border-[#202a38] bg-[#0e131a]/95 px-5 py-2.5 text-[11.5px]">
        {latestAudit ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span className="shrink-0 rounded-full bg-[#c42e20] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#ffffff]">
                Updated
              </span>
              <span className="truncate font-display font-medium text-[#f5f1e8]">
                {latestAudit.headline}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={onUndoLast}
                className="flex items-center gap-1 rounded-full bg-[#151c26] px-2.5 py-1 font-mono text-[10px] text-[#b5bfcc] ring-1 ring-[#283344] hover:text-[#f5f1e8]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Undo
              </button>
              <button
                type="button"
                onClick={onOpenAudit}
                className="rounded-full bg-[#f5f1e8] px-3 py-1 font-mono text-[10px] font-semibold text-[#161b22] hover:bg-[#fcfaf5]"
              >
                See what changed
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-[#b5bfcc]">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-3.5 rounded-sm bg-[#f5f1e8]" />
              Real-world thing (<strong className="font-medium text-[#f5f1e8]">Object</strong>)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 rounded-full bg-[#8e9cb0]" />
              Relationship (<strong className="font-medium text-[#f5f1e8]">Link</strong>)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-3.5 rounded-sm bg-[#e34234]" />
              Action / Crisis danger
            </span>
            <span className="hidden text-[#9aa7b8] xl:inline">
              Tip: click any card to read its story
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
