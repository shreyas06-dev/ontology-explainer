import { useState } from 'react'
import { ArrowRight, Layers } from 'lucide-react'
import { RAW_CSV_ROWS, type CsvRow } from '../data/ontologyData'

interface RealityVsOntologyViewProps {
  semanticOverlay: boolean
  onToggleSemantic: () => void
  onHoverObjects: (objectIds: string[]) => void
  onGoToExplorer: (objectId?: string) => void
}

type EntityLens = 'all' | 'order' | 'customer' | 'material'

const ENTITY_SPOTLIGHTS: Array<{
  id: Exclude<EntityLens, 'all'>
  label: string
  hint: string
  objectIds: string[]
}> = [
  { id: 'order', label: 'Order', hint: 'What was promised', objectIds: ['ORD-8841'] },
  { id: 'customer', label: 'Customer', hint: 'Who is waiting', objectIds: ['CUS-019'] },
  { id: 'material', label: 'Part (SKU)', hint: 'What it’s made of', objectIds: ['MAT-TI90'] },
]

export function RealityVsOntologyView({
  semanticOverlay,
  onToggleSemantic,
  onHoverObjects,
  onGoToExplorer,
}: RealityVsOntologyViewProps) {
  const [selectedRow, setSelectedRow] = useState<CsvRow | null>(null)
  const [entitySpot, setEntitySpot] = useState<EntityLens>('all')

  const handleSpotClick = (id: Exclude<EntityLens, 'all'>) => {
    const next = entitySpot === id ? 'all' : id
    setEntitySpot(next)
    if (next === 'all') {
      onHoverObjects(selectedRow ? selectedRow.mapsToObjectIds : [])
    } else {
      const cfg = ENTITY_SPOTLIGHTS.find((s) => s.id === next)
      onHoverObjects(cfg ? cfg.objectIds : [])
    }
  }

  const handleSelectRow = (row: CsvRow) => {
    setEntitySpot('all')
    setSelectedRow(row)
    onHoverObjects(row.mapsToObjectIds)
  }

  const colHighlight = (col: 'order' | 'customer' | 'material') => {
    if (entitySpot === 'all') return ''
    return entitySpot === col
      ? 'bg-[#e34234]/15 font-semibold text-[#b32619]'
      : 'opacity-35'
  }

  return (
    <div className="flex flex-col gap-6 px-6 py-7 sm:px-7">
      {/* Warm Editorial Hero */}
      <div className="reveal-stagger" style={{ animationDelay: '60ms' }}>
        <span className="inline-flex items-center rounded-full bg-[#ebe5d8] px-3 py-1 font-mono text-[10.5px] font-medium text-[#4b5563]">
          Step 1 of 3 · The Semantic Layer
        </span>
        <h1 className="mt-3 font-display text-[38px] leading-[1.02] font-bold tracking-[-0.03em] text-[#161b22] sm:text-[46px]">
          Messy Data
          <br />
          <span className="text-[#4b5563]">→ Clear Map</span>
        </h1>
        <p className="mt-3 text-[15px] leading-[1.58] text-[#374151]">
          Most companies run on giant spreadsheets where one row mixes together an <strong>order</strong>, a <strong>customer</strong>, and a <strong>part</strong>. An <strong>Ontology</strong> pulls them apart into clean, connected cards on the right.
        </p>
      </div>

      {/* Plain-English Digital Twin vs Ontology 2-line Anchor */}
      <div
        className="reveal-stagger rounded-2xl bg-[#ebe5d8]/85 p-4 text-[13.5px] leading-[1.5] text-[#161b22]"
        style={{ animationDelay: '110ms' }}
      >
        <p>
          <strong>Digital Twin:</strong> Like a live photo — shows you what exists.
        </p>
        <p className="mt-1">
          <strong>Ontology:</strong> Like Google Maps + buttons — shows what exists <em>and</em> lets you take action on it.
        </p>
      </div>

      {/* Interactive 3-Entity Highlighter */}
      <div className="reveal-stagger" style={{ animationDelay: '160ms' }}>
        <div className="mb-2 text-[12px] font-semibold text-[#161b22]">
          Try it: highlight one real thing inside the spreadsheet
        </div>
        <div className="flex flex-wrap gap-2">
          {ENTITY_SPOTLIGHTS.map((item) => {
            const active = entitySpot === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSpotClick(item.id)}
                aria-pressed={active}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-all ${
                  active
                    ? 'bg-[#c42e20] text-[#ffffff] shadow-sm'
                    : 'bg-[#fcfaf5] text-[#161b22] ring-1 ring-[#d9d1c1] hover:ring-[#161b22]'
                }`}
              >
                {item.label}
                <span className={`ml-1.5 text-[11px] ${active ? 'text-[#f5f1e8]/90' : 'text-[#5b6573]'}`}>
                  · {item.hint}
                </span>
              </button>
            )
          })}
          {entitySpot !== 'all' && (
            <button
              type="button"
              onClick={() => {
                setEntitySpot('all')
                onHoverObjects(selectedRow ? selectedRow.mapsToObjectIds : [])
              }}
              className="rounded-full px-2.5 py-1.5 text-[11.5px] font-medium text-[#4b5563] underline hover:text-[#161b22]"
            >
              Show all
            </button>
          )}
        </div>
      </div>

      {/* Soft Elevated Raw Spreadsheet */}
      <div className="reveal-stagger" style={{ animationDelay: '200ms' }}>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <span className="font-mono text-[11px] font-medium text-[#4b5563]">
            raw_export.csv
          </span>
          <span className="text-[11px] text-[#b32619]">
            Click a row to trace it →
          </span>
        </div>

        <div className="paper-card editorial-scroll-paper overflow-x-auto rounded-2xl ring-1 ring-[#d9d1c1]">
          <table className="w-full border-collapse text-left font-mono text-[10px]">
            <thead>
              <tr className="border-b border-[#e6dfd1] bg-[#f0eadf] text-[#4b5563]">
                <th className={`px-2.5 py-2 font-medium whitespace-nowrap ${colHighlight('order')}`}>
                  order_id
                </th>
                <th className={`px-2.5 py-2 font-medium whitespace-nowrap ${colHighlight('customer')}`}>
                  email
                </th>
                <th className={`px-2.5 py-2 font-medium whitespace-nowrap ${colHighlight('material')}`}>
                  part
                </th>
                <th className="px-2.5 py-2 font-medium whitespace-nowrap">note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe9dd] tabular-nums">
              {RAW_CSV_ROWS.map((row) => {
                const isSelected = entitySpot === 'all' && selectedRow?.rowNum === row.rowNum
                return (
                  <tr
                    key={row.rowNum}
                    onMouseEnter={() => {
                      if (entitySpot === 'all') onHoverObjects(row.mapsToObjectIds)
                    }}
                    onMouseLeave={() => {
                      if (entitySpot === 'all') {
                        onHoverObjects(selectedRow ? selectedRow.mapsToObjectIds : [])
                      }
                    }}
                    onClick={() => handleSelectRow(row)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#161b22] text-[#f5f1e8]'
                        : 'text-[#161b22] hover:bg-[#f0eadf]/70'
                    }`}
                  >
                    <td className={`px-2.5 py-2 whitespace-nowrap ${colHighlight('order')}`}>
                      {row.order_id}
                    </td>
                    <td
                      className={`max-w-[116px] truncate px-2.5 py-2 whitespace-nowrap ${colHighlight('customer')}`}
                      title={row.customer_email}
                    >
                      {row.customer_email}
                    </td>
                    <td className={`px-2.5 py-2 whitespace-nowrap ${colHighlight('material')}`}>
                      {row.sku}
                    </td>
                    <td className={`px-2.5 py-2 whitespace-nowrap ${!isSelected ? 'text-[#b32619]' : 'text-[#ff9c91]'}`}>
                      {row.note}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {selectedRow && entitySpot === 'all' && (
          <p className="mt-2.5 text-[12.5px] leading-snug text-[#4b5563]">
            <strong className="text-[#161b22]">Row {selectedRow.rowNum} problem:</strong>{' '}
            {selectedRow.whyMessy}
          </p>
        )}
      </div>

      {/* Gentle 3-word vocabulary strip + Semantic Toggle */}
      <div className="paper-card rounded-2xl p-4 ring-1 ring-[#d9d1c1]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#161b22]" aria-hidden="true" />
            <div>
              <div className="text-[13px] font-bold text-[#161b22]">
                The 3 building blocks (Semantic Layer)
              </div>
              <p className="mt-0.5 text-[12.5px] leading-snug text-[#4b5563]">
                <strong>Objects</strong> (cards), <strong>Properties</strong> (facts inside), and <strong>Links</strong> (lines between them).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSemantic}
            role="switch"
            aria-checked={semanticOverlay}
            aria-label="Toggle schema labels on map"
            className={`relative mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              semanticOverlay ? 'bg-[#161b22]' : 'bg-[#d5ccbb]'
            }`}
          >
            <span
              className={`h-5 w-5 rounded-full bg-[#fcfaf5] shadow-sm transition-transform ${
                semanticOverlay ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Friendly Next Step CTA */}
      <button
        type="button"
        onClick={() => onGoToExplorer('SHP-4402')}
        className="flex items-center justify-between rounded-2xl bg-[#161b22] px-5 py-4 text-left text-[#f5f1e8] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#c42e20]"
      >
        <div>
          <div className="font-mono text-[10px] tracking-[0.04em] text-[#f5f1e8]/75">
            Next · Step 2 of 3
          </div>
          <div className="mt-0.5 font-display text-[15px] font-bold">
            See how the map takes action
          </div>
        </div>
        <ArrowRight className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
      </button>
    </div>
  )
}
