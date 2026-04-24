# ⚡ HR Workflow Designer

A production-quality, dark-themed HR Workflow Designer built with React 18, TypeScript, React Flow, Zustand, and Tailwind CSS. Visually design, configure, and simulate complex HR automation workflows using a drag-and-drop canvas — no backend required.

---

## 📸 Preview

> Three-panel layout: Node Palette → Canvas → Config Panel

- **Left:** Draggable node type palette (5 node types)
- **Center:** React Flow canvas with dot-grid background, minimap, zoom controls
- **Right:** Slide-in configuration panel per selected node
- **Top:** Navbar with Test Workflow, Export/Import JSON buttons

---

## 🚀 How to Run

### Prerequisites
- Node.js v18 or higher
- npm v9 or higher

### Steps

```bash
# 1. Clone or navigate to the project directory
cd trendence-task

# 2. Install all dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Open in your browser
# → http://localhost:5173
```

### Build for Production

```bash
npm run build       # Compiles TypeScript + bundles with Vite
npm run preview     # Previews the production build locally
```

---

## 🏗️ Architecture

### Tech Stack

| Technology | Version | Role |
|---|---|---|
| React | 18 | UI framework |
| TypeScript | 5 (strict) | Type safety |
| @xyflow/react | latest | Flow canvas engine |
| Zustand | 5 | Global state management |
| Tailwind CSS | 4 | Utility-first styling |
| Vite | 6 | Dev server + bundler |

---

### Project Structure

```
src/
├── types.ts             # All TypeScript interfaces & union types
├── mockApi.ts           # In-memory mock API (GET /automations, POST /simulate)
├── store.ts             # Zustand global store (state + all actions)
├── CustomNodes.tsx      # 5 custom React Flow node components
├── NodeConfigPanel.tsx  # Right-side config forms for each node type
├── Sidebar.tsx          # Left palette with draggable node items
├── SimulationPanel.tsx  # Modal with animated execution timeline
├── App.tsx              # Root layout, Navbar, Canvas, keyboard shortcuts
├── index.css            # Global styles, React Flow dark theme, animations
└── main.tsx             # React 18 entry point (createRoot)
```

---

### Component Architecture

```
App
├── Navbar                    (export/import JSON, test workflow button, validation badges)
├── Sidebar                   (palette of 5 draggable node types)
├── Canvas (ReactFlow)
│   ├── StartNode
│   ├── TaskNode
│   ├── ApprovalNode
│   ├── AutomatedNode
│   └── EndNode
├── NodeConfigPanel           (conditionally rendered when a node is selected)
│   ├── StartForm
│   ├── TaskForm
│   ├── ApprovalForm
│   ├── AutomatedForm         (fetches automation list from mock API on mount)
│   └── EndForm
└── SimulationPanel           (modal, triggered by "Test Workflow")
```

---

### State Management (Zustand Store)

All application state lives in a single `useWorkflowStore`. It is intentionally flat — no nested slices — keeping it easy to read and extend.

```
useWorkflowStore
├── nodes[]               React Flow node array
├── edges[]               React Flow edge array
├── selectedNodeId        Currently selected node (drives right panel visibility)
├── automations[]         Loaded once on mount from mock GET /automations
├── simSteps[]            Execution log from mock POST /simulate
├── simRunning            Boolean — controls spinner visibility
├── simOpen               Boolean — controls simulation modal visibility
├── validationErrors[]    Array of { nodeId?, message, severity }
├── history[]             Snapshot stack for undo/redo (max 50 entries)
└── historyIdx            Current pointer in history stack
```

Key store actions:
- `addNode` / `updateNode` / `deleteNode` — mutate nodes, push to history, re-validate
- `onConnect` — adds an edge with animated indigo style, pushes history
- `validate` — runs graph analysis (connectivity, required fields, start/end presence), updates `hasError` flag on each node
- `runSimulation` — calls `postSimulate`, streams steps one-by-one via a callback
- `undo` / `redo` — walks the history stack

---

### Mock API Layer (`mockApi.ts`)

Simulates two REST-style endpoints entirely in memory — no `fetch()`, no network calls.

#### `GET /automations`
```ts
getAutomations(): Promise<Automation[]>
```
Returns a hardcoded list of 4 automations after a 100ms artificial delay. Called once on app mount via `loadAutomations()` in the store.

#### `POST /simulate`
```ts
postSimulate(nodes, edges, onStep): Promise<SimulationStep[]>
```
1. Runs **topological sort** (Kahn's algorithm) on the node graph
2. Iterates sorted nodes, awaiting a **350ms delay** per node (simulates async execution)
3. Calls `onStep(step)` after each node — the store appends this to `simSteps[]` in real time, producing the animated timeline effect

---

## 🎨 Design Decisions

### 1. Single Zustand Store (No Slices)
Chose a flat store over sliced stores because the app's state is naturally interconnected — for example, `validate()` reads both `nodes` and `edges`, and `runSimulation` depends on `validationErrors`. Splitting would add indirection without benefit at this scale.

### 2. CSS Classes Over Inline Tailwind Everywhere
Tailwind utilities are used for layout and spacing. For reusable UI patterns (buttons, badges, form inputs, node cards), named CSS classes (`.btn`, `.form-input`, `.badge-success`) are defined in `index.css`. This avoids deeply nested `className` strings and makes the node components cleaner.

### 3. Controlled Forms Per Node Type
Each form (StartForm, TaskForm, etc.) maintains its own local `useState` copy of the node data. Edits are **not** pushed to the store until "Apply Changes" is clicked. This prevents the canvas from re-rendering on every keystroke and gives users a clear save affordance.

### 4. Undo/Redo via Snapshot History
Rather than action-based undo (complex to implement correctly with React Flow), the store takes a deep-copy JSON snapshot of `nodes + edges` before every mutating action and pushes it onto a capped (50-entry) stack. Simple, reliable, and sufficient for this scale.

### 5. Topological Sort for Simulation
The mock `POST /simulate` doesn't just iterate nodes in insertion order — it runs **Kahn's BFS topological sort** on the graph. This ensures nodes are always executed in dependency order (parent before child), which is the correct semantic for a workflow engine.

### 6. Validation on Every Mutation
`validate()` is called after every `addNode`, `updateNode`, `deleteNode`, and `importWorkflow`. This keeps the `hasError` badge on nodes and the navbar error counter always in sync without needing a separate "Validate" button.

---

## 📋 Assumptions

- **No real backend.** All data is in-memory. The app resets on page refresh — this is intentional per the task constraints ("no localStorage, no real HTTP").
- **Single start node.** The simulation assumes one entry point. Multiple start nodes generate a warning but the app still works by picking the first one found.
- **Linear/DAG workflows.** Cycles in the graph are not explicitly detected (only a warning about unreachable nodes is shown). A production system would reject cyclic graphs.
- **Automation params are all strings.** The mock API defines params as `string[]`. All dynamic param fields render as plain text inputs. In production, params would have types (email, number, dropdown, etc.).
- **No authentication or multi-user.** The app is single-user, single-session.
- **Tailwind CSS v4.** The project uses Tailwind v4 which has a different config model (`@import "tailwindcss"` in CSS instead of a `tailwind.config.js`). This is the latest version installed by npm.

---

## ⚠️ What's Incomplete / Known Limitations

| Area | Current State | Reason |
|---|---|---|
| Cycle detection | Not implemented | Kahn's sort silently drops cyclic nodes; no explicit error shown |
| Edge labels | Not shown | React Flow edges render without labels by default |
| Node resizing | Not implemented | Fixed node widths; React Flow supports this via plugin |
| Multi-select delete | Partial | React Flow handles it but store's `deleteNode` is single-ID |
| Drag-to-reorder edges | Not supported | Would need custom edge types |
| Responsive/mobile | Not optimised | Canvas interactions require mouse; touch events not handled |

---

## 🔮 What I Would Improve With More Time

### 1. Real Backend Integration
Replace `mockApi.ts` with real `fetch()` calls to a Node.js/Express or FastAPI backend. The store's `loadAutomations()` and `runSimulation()` already follow the right async pattern — only the API module needs to change.

### 2. Cycle Detection
Add a DFS-based cycle detector in `validate()`. Show a hard error on the specific edge or node that creates the cycle.

### 3. Conditional Branching
Add an **Condition Node** type with `true`/`false` output handles, enabling if/else branching in workflows (like n8n's IF node).

### 4. Persistent Storage
Add optional save-to-`localStorage` or save-to-backend so workflows survive page refresh. The `importWorkflow` and export-JSON functions are already designed for this.

### 5. Node Search & Templates
A search bar in the sidebar to filter node types, and pre-built workflow templates (e.g., "Standard Onboarding", "Leave Approval") a user can load with one click.

### 6. Real-time Collaboration
Integrate a CRDT library (like Yjs) so multiple HR designers can edit the same workflow simultaneously.

### 7. Automated Testing
Add Vitest unit tests for:
- `mockApi.ts` — topo sort correctness
- `store.ts` — undo/redo stack behaviour, validation logic
- Component tests with React Testing Library for form validation

---


