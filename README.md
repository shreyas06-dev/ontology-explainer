# Understanding Ontology

An interactive visual explainer that teaches what an **Ontology** is—and why it goes beyond a passive **Digital Twin**—using a live, plain-English supply-chain scenario.

**Live Demo:** https://shreyas06-dev.github.io/ontology-explainer/

Built with React, TypeScript, Vite, and Tailwind CSS v4.

---

## What It Teaches

1. **Messy Data → Clear Map *(Semantic Layer)***
   - Shows how a flat spreadsheet (`raw_export.csv`) tangles multiple real-world things (an **Order**, a **Customer**, and a **Part**) into repeated, inconsistent rows.
   - Interactive entity spotlight pills let you isolate each entity in the spreadsheet and on the live map simultaneously, and a **Schema Labels** toggle reveals `Object Types`, `Properties`, and `Link` cardinalities.

2. **Make It Act *(Kinetic Layer)***
   - Click any card on the map to read its plain-English story, facts (`Properties`), and relationships (`Links`).
   - Flip on **Live Controls** to attach executable **Actions** (such as *Re-route by Air Freight*, *Switch to Harbor Parts*, *Ease Machine Workload*, and *Rush This Order*). Clicking an action fires a visual pulse across connected links, updates every affected card, and logs before/after diffs in the **Changes** drawer with one-click **Undo**.

3. **Digital Twin vs. Lens *(Cognitive Lens)***
   - Switch between **Normal Day (Peacetime)** and **Crisis Mode** over the exact same physical facts to see how an Ontology surfaces new entity types (`ConflictZone`, `SanctionedEntity`, `ComplianceHold`) and built-in safety rules rather than staying locked to one static picture.

---

## Tech Stack

- **React 18** + **TypeScript**
- **Vite 6** + **Tailwind CSS v4**
- **Lucide React** icons
- **Space Grotesk** & **IBM Plex Mono** (bundled locally via `@fontsource`)

---

## Running Locally

```bash
npm install
npm run dev      # Start dev server at http://localhost:5173
```

Other scripts:

```bash
npm run build    # Type-check and build production bundle into dist/
npm run preview  # Preview the production build locally
```

---

## Project Structure

```text
src/
├── App.tsx                              # App state, kinetic propagation, undo/reset
├── index.css                            # Theme tokens, dot-grid surface, animations
├── data/
│   └── ontologyData.ts                  # Supply-chain objects, links, CSV rows & actions
└── components/
    ├── Masthead.tsx                     # Top navigation, progress & change log trigger
    ├── ObjectGraphCanvas.tsx            # Interactive curved-link map & floating cards
    ├── RealityVsOntologyView.tsx        # Step 1: CSV untangling & schema toggle
    ├── ObjectExplorerView.tsx           # Step 2: Object story, facts & Live Controls
    ├── CognitiveLensView.tsx            # Step 3: Normal Day vs. Crisis Mode & takeaway
    └── AuditDrawer.tsx                  # Before/after change log with undo
```

---

## Further Reading

- [Palantir Ontology Overview](https://www.palantir.com/docs/foundry/ontology/overview/) — Official documentation on Object Types, Link Types, Action Types, and Functions.
- [Core Concepts: Semantic vs. Kinetic Elements](https://www.palantir.com/docs/foundry/ontology/core-concepts/) — How an Ontology pairs a data model with operational actions.
- [What Is a Digital Twin? (IBM)](https://www.ibm.com/topics/what-is-a-digital-twin) — Background on traditional digital twins for comparison.

---

## License

[MIT](./LICENSE)
