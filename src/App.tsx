import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ACTION_TYPES,
  createInitialLinks,
  createInitialObjects,
  type AuditEntry,
  type LensMode,
  type OntologyLink,
  type OntologyObject,
  type PropertyMutation,
  type ViewId,
} from './data/ontologyData'
import { Masthead } from './components/Masthead'
import { ObjectGraphCanvas } from './components/ObjectGraphCanvas'
import { RealityVsOntologyView } from './components/RealityVsOntologyView'
import { ObjectExplorerView } from './components/ObjectExplorerView'
import { CognitiveLensView } from './components/CognitiveLensView'
import { AuditDrawer } from './components/AuditDrawer'

export function App() {
  const [activeView, setActiveView] = useState<ViewId>('reality')
  const [lensMode, setLensMode] = useState<LensMode>('peacetime')
  const [semanticOverlay, setSemanticOverlay] = useState(false)
  const [kineticMode, setKineticMode] = useState(false)

  const [objects, setObjects] = useState<Record<string, OntologyObject>>(() => createInitialObjects())
  const [links, setLinks] = useState<OntologyLink[]>(() => createInitialLinks())
  const [selectedObjectId, setSelectedObjectId] = useState<string>('SHP-4402')
  const [highlightedObjectIds, setHighlightedObjectIds] = useState<string[]>([])

  const [flashingObjectIds, setFlashingObjectIds] = useState<string[]>([])
  const [pulsingLinkIds, setPulsingLinkIds] = useState<string[]>([])
  const [recentDeltasByObject, setRecentDeltasByObject] = useState<Record<string, string>>({})
  const [isExecuting, setIsExecuting] = useState(false)

  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([])
  const [auditOpen, setAuditOpen] = useState(false)

  const [progress, setProgress] = useState({
    semanticExplored: false,
    actionExecuted: false,
    crisisExplored: false,
  })

  const timersRef = useRef<number[]>([])
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }, [])

  // Build lookup of latest mutations per object/property for inline before/after strikethrough
  const latestMutationsByObject = useMemo(() => {
    const map: Record<string, Record<string, PropertyMutation>> = {}
    // Oldest -> newest so newest overwrites
    for (let i = auditEntries.length - 1; i >= 0; i -= 1) {
      for (const mut of auditEntries[i].mutations) {
        if (!map[mut.objectId]) map[mut.objectId] = {}
        map[mut.objectId][mut.propertyKey] = mut
      }
    }
    return map
  }, [auditEntries])

  const actionCountsByObject = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const act of ACTION_TYPES) {
      if (act.lensAvailability === 'crisis' && lensMode !== 'crisis') continue
      if (act.isCompleted(objects, lensMode)) continue
      counts[act.ownerObjectId] = (counts[act.ownerObjectId] ?? 0) + 1
    }
    return counts
  }, [objects, lensMode])

  const sessionStats = useMemo(() => {
    const mutatedSet = new Set<string>()
    let patchCount = 0
    for (const entry of auditEntries) {
      entry.impactedObjectIds.forEach((id) => mutatedSet.add(id))
      patchCount += entry.mutations.length
    }
    return {
      actionsRun: auditEntries.length,
      objectsMutated: mutatedSet.size,
      propertiesPatched: patchCount,
    }
  }, [auditEntries])

  const handleChangeView = useCallback((view: ViewId) => {
    setActiveView(view)
    if (view !== 'reality') {
      setHighlightedObjectIds([])
    }
  }, [])

  const handleToggleSemantic = useCallback(() => {
    setSemanticOverlay((prev) => {
      const next = !prev
      if (next) {
        setProgress((p) => ({ ...p, semanticExplored: true }))
      }
      return next
    })
  }, [])

  const handleToggleKinetic = useCallback(() => {
    setKineticMode((prev) => !prev)
  }, [])

  const handleChangeLens = useCallback((mode: LensMode) => {
    setLensMode(mode)
    setHighlightedObjectIds([])
    if (mode === 'crisis') {
      setProgress((p) => ({ ...p, crisisExplored: true }))
      setFlashingObjectIds(['SAN-302', 'CNZ-07', 'HLD-910'])
      scheduleTimer(() => setFlashingObjectIds([]), 1000)
    }
  }, [scheduleTimer])

  const handleSelectObjectFromCanvas = useCallback(
    (objectId: string) => {
      setSelectedObjectId(objectId)
      setHighlightedObjectIds([])
      if (activeView === 'reality') {
        setActiveView('explorer')
      }
    },
    [activeView]
  )

  const handleExecuteAction = useCallback(
    (actionId: string) => {
      const action = ACTION_TYPES.find((a) => a.id === actionId)
      if (!action || isExecuting) return
      if (action.blockedReason && action.blockedReason(objects, lensMode)) return
      if (action.isCompleted(objects, lensMode)) return

      setIsExecuting(true)
      setKineticMode(true)
      setHighlightedObjectIds([])

      const snapshotBefore = {
        objects: structuredClone(objects),
        links: structuredClone(links),
      }
      const result = action.execute(objects, links, lensMode)

      // Phase 1: Traveling vermilion edge pulse across affected links
      setPulsingLinkIds(result.impactedLinkIds)
      setFlashingObjectIds([action.ownerObjectId])

      // Phase 2: Commit mutation & cascade crisp vermilion highlight across linked nodes
      scheduleTimer(() => {
        setObjects(result.nextObjects)
        setLinks(result.nextLinks)
        setFlashingObjectIds(result.impactedObjectIds)

        // Short plain-English delta pills shown briefly on each mutated card
        const deltaMap: Record<string, string> = {}
        for (const m of result.mutations) {
          if (!deltaMap[m.objectId]) {
            deltaMap[m.objectId] = `${m.propertyLabel}: ${m.after}`
          }
        }
        setRecentDeltasByObject(deltaMap)

        const stamp = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
        const entry: AuditEntry = {
          id: `${action.id}-${Date.now()}`,
          timestamp: stamp,
          actionId: action.id,
          actionTypeId: action.actionTypeId,
          actionLabel: action.label,
          functionCall: result.functionCall,
          lens: lensMode,
          headline: result.headline,
          summary: result.summary,
          mutations: result.mutations,
          impactedObjectIds: result.impactedObjectIds,
          snapshotBefore,
        }
        setAuditEntries((prev) => [entry, ...prev])
        setProgress((p) => ({ ...p, actionExecuted: true }))
        setIsExecuting(false)
      }, 420)

      // Phase 3: Clear transient motion cues cleanly
      scheduleTimer(() => {
        setPulsingLinkIds([])
        setFlashingObjectIds([])
      }, 1500)

      scheduleTimer(() => {
        setRecentDeltasByObject({})
      }, 4200)
    },
    [isExecuting, lensMode, links, objects, scheduleTimer]
  )

  const handleUndoLast = useCallback(() => {
    setAuditEntries((prev) => {
      if (prev.length === 0) return prev
      const [latest, ...rest] = prev
      setObjects(latest.snapshotBefore.objects)
      setLinks(latest.snapshotBefore.links)
      setRecentDeltasByObject({})
      setFlashingObjectIds(latest.impactedObjectIds)
      scheduleTimer(() => setFlashingObjectIds([]), 700)
      return rest
    })
  }, [scheduleTimer])

  const handleResetAll = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
    setObjects(createInitialObjects())
    setLinks(createInitialLinks())
    setAuditEntries([])
    setFlashingObjectIds([])
    setPulsingLinkIds([])
    setRecentDeltasByObject({})
    setIsExecuting(false)
    setHighlightedObjectIds([])
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-[#0d1117] text-[#f3efe6] lg:h-screen lg:overflow-hidden">
      <Masthead
        activeView={activeView}
        onChangeView={handleChangeView}
        lensMode={lensMode}
        auditCount={auditEntries.length}
        onToggleAudit={() => setAuditOpen(true)}
        onReset={handleResetAll}
        progress={progress}
      />

      {/* Persistent Split-Screen Topology: Parchment Editorial Deck + Soft Blueprint Map */}
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {/* Left Editorial / Interactive Deck on Archival Parchment */}
        <aside
          aria-label="Interactive Guide"
          className="editorial-scroll-paper reveal-stagger w-full bg-[#f5f1e8] text-[#161b22] lg:h-full lg:w-[426px] lg:shrink-0 lg:overflow-y-auto lg:shadow-[8px_0_30px_-14px_rgba(0,0,0,0.45)] xl:w-[454px]"
          style={{ animationDelay: '60ms' }}
        >
          {activeView === 'reality' && (
            <RealityVsOntologyView
              semanticOverlay={semanticOverlay}
              onToggleSemantic={handleToggleSemantic}
              onHoverObjects={setHighlightedObjectIds}
              onGoToExplorer={(objId) => {
                if (objId) setSelectedObjectId(objId)
                setHighlightedObjectIds([])
                setActiveView('explorer')
              }}
            />
          )}

          {activeView === 'explorer' && (
            <ObjectExplorerView
              objects={objects}
              links={links}
              selectedObjectId={selectedObjectId}
              onSelectObject={setSelectedObjectId}
              kineticMode={kineticMode}
              onToggleKinetic={handleToggleKinetic}
              lensMode={lensMode}
              onExecuteAction={handleExecuteAction}
              isExecuting={isExecuting}
              latestMutationsByObject={latestMutationsByObject}
              onGoToLens={() => setActiveView('lens')}
            />
          )}

          {activeView === 'lens' && (
            <CognitiveLensView
              lensMode={lensMode}
              onChangeLens={handleChangeLens}
              objects={objects}
              onExecuteAction={handleExecuteAction}
              isExecuting={isExecuting}
              onInspectObject={(id) => {
                setSelectedObjectId(id)
                setActiveView('explorer')
              }}
              stats={sessionStats}
              progress={progress}
            />
          )}
        </aside>

        {/* Right Persistent Object Graph Blueprint Canvas */}
        <div
          className="reveal-stagger flex min-h-[560px] flex-1 flex-col lg:h-full lg:min-h-0"
          style={{ animationDelay: '160ms' }}
        >
          <ObjectGraphCanvas
            objects={objects}
            links={links}
            selectedObjectId={activeView === 'explorer' ? selectedObjectId : null}
            highlightedObjectIds={activeView === 'reality' ? highlightedObjectIds : []}
            flashingObjectIds={flashingObjectIds}
            pulsingLinkIds={pulsingLinkIds}
            semanticOverlay={semanticOverlay}
            onToggleSemantic={handleToggleSemantic}
            kineticMode={kineticMode}
            lensMode={lensMode}
            onSelectObject={handleSelectObjectFromCanvas}
            actionCountsByObject={actionCountsByObject}
            latestAudit={auditEntries[0] ?? null}
            onOpenAudit={() => setAuditOpen(true)}
            onUndoLast={handleUndoLast}
            recentDeltasByObject={recentDeltasByObject}
          />
        </div>
      </main>

      <AuditDrawer
        open={auditOpen}
        entries={auditEntries}
        onClose={() => setAuditOpen(false)}
        onUndoLast={handleUndoLast}
        onClearReset={() => {
          handleResetAll()
          setAuditOpen(false)
        }}
      />
    </div>
  )
}

export default App
