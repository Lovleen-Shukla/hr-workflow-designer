# HR Workflow Designer

A fully functional, production-quality HR workflow designer prototype built with **React**, **TypeScript**, and **React Flow**. Create, configure, and simulate HR automation workflows visually.

## Screenshots

![Main Dashboard](./public/preview2.png)
![Main Dashboard](./public/preview1.png)

<!-- Add more screenshots below -->
<!-- ![Node Configuration](./public/screenshot_node_config.png) -->
<!-- ![Simulation Modal](./public/screenshot_simulation.png) -->
<!-- ![Workflow Templates](./public/screenshot_templates.png) -->

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Install & Run

```bash
# Install dependencies
npm install

# Initialize MSW Service Worker (already done — public/mockServiceWorker.js)
npx msw init public/ --save

# Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🎯 Features

### Workflow Canvas (React Flow)
- **Drag-and-drop** nodes from the sidebar onto the canvas
- **5 node types**: Start, Task, Approval, Automated Step, End
- **Connect nodes** with smooth-step edges; animated when selected
- **Click to configure** — opens the right-hand properties panel
- **Delete** selected node/edge with `Del` or `Backspace`
- **Snap-to-grid** for clean alignment (16×16 grid)
- **Minimap** for large workflows
- **Zoom controls** (or Ctrl+scroll)

### Node Configuration Forms
Each node type has a dedicated configuration panel:

| Node Type | Configurable Fields |
|-----------|-------------------|
| **Start** | Title, metadata key-value pairs |
| **Task** | Title (required), description, assignee, due date, custom fields |
| **Approval** | Title, approver role (Manager/HRBP/Director/VP/C-Suite), auto-approve threshold |
| **Automated** | Title, action from mock API, dynamic action parameters |
| **End** | End message, summary report toggle |

### Node Types & Colors
- 🟢 **Start** (`#10b981`) — Workflow entry point; no incoming connections
- 🟣 **Task** (`#6366f1`) — Human action step; assignee + due date
- 🟡 **Approval** (`#f59e0b`) — Multi-level sign-off with auto-approve timer
- 🔵 **Automated** (`#06b6d4`) — System action powered by mock API
- 🔴 **End** (`#f43f5e`) — Workflow completion; optional summary flag

### Mock API Integration (MSW)
Uses [MSW v2](https://mswjs.io/) for zero-backend API mocking intercepted in the browser:

**`GET /api/automations`** — Returns available automation actions:
```json
[
  { "id": "send_email",    "label": "Send Email",             "params": ["to", "subject", "body"] },
  { "id": "generate_doc",  "label": "Generate Document",      "params": ["template", "recipient"] },
  { "id": "notify_slack",  "label": "Notify Slack",           "params": ["channel", "message"] },
  { "id": "create_ticket", "label": "Create HRIS Ticket",     "params": ["title", "priority"] },
  { "id": "update_record", "label": "Update Employee Record",  "params": ["field", "value"] },
  { "id": "schedule_meet", "label": "Schedule Meeting",        "params": ["attendees", "date", "agenda"] },
  { "id": "assign_badge",  "label": "Assign Security Badge",   "params": ["zone", "expiry"] }
]
```

**`POST /api/simulate`** — Accepts workflow JSON, returns step-by-step execution log with validation errors, topological ordering, and mock durations.

### Workflow Simulation Sandbox
Click **Run Simulation** in the topbar to:
1. Serialize the entire workflow graph
2. Send to `POST /api/simulate`
3. Display animated step-by-step execution timeline
4. Show validation errors (missing Start, unreachable nodes, cycles, etc.)
5. Summary stats: step count, total duration, pass/fail

### Undo / Redo
- `Ctrl+Z` / `⌘+Z` — Undo
- `Ctrl+Y` / `Ctrl+Shift+Z` — Redo
- Up to 50 history snapshots per session

### Import / Export JSON
Export and import workflows as structured JSON:
```json
{
  "workflowName": "Employee Onboarding",
  "nodes": [...],
  "edges": [...]
}
```

### Workflow Templates
Four pre-built templates available in the sidebar **Templates** tab:
- 🎉 Employee Onboarding
- 🏖️ Leave Approval
- 📄 Document Verification
- 📊 Performance Review

---

## 🏗️ Architecture

```
src/
├── api/                  # Mock API layer (MSW)
│   ├── handlers.ts       # GET /automations, POST /simulate
│   ├── client.ts         # fetch() wrappers (fetchAutomations, simulateWorkflow)
│   └── browser.ts        # MSW setupWorker() entrypoint
│
├── components/           # Layout-level UI components
│   ├── Topbar.tsx        # Brand, editable workflow name, undo/redo, actions
│   └── Sidebar.tsx       # Node palette + workflow templates
│
├── forms/                # Node configuration forms
│   ├── NodeFormPanel.tsx # Panel shell + node-type router
│   ├── FormPrimitives.tsx# Reusable: Field, TextInput, TextArea, Select, Toggle, KVEditor
│   ├── StartForm.tsx
│   ├── TaskForm.tsx
│   ├── ApprovalForm.tsx
│   ├── AutoForm.tsx      # Fetches mock automation actions dynamically
│   └── EndForm.tsx
│
├── hooks/                # Custom React hooks
│   ├── useDragDrop.ts    # onDragStart / onDrop for sidebar→canvas DnD
│   ├── useAutomations.ts # Fetch + cache automation actions from mock API
│   └── useSimulation.ts  # Run + track lifecycle of a workflow simulation
│
├── nodes/                # React Flow custom node rendering
│   ├── WorkflowNode.tsx  # Single generic node for all 5 types
│   ├── WorkflowNode.module.css
│   ├── NodeIcons.tsx     # SVG icon components per node type
│   └── nodeConfig.ts     # Colors, labels, descriptions, sidebar palette
│
├── sandbox/              # Simulation UI
│   └── SandboxModal.tsx  # Animated execution timeline modal
│
├── store/                # Zustand global state
│   └── workflowStore.ts  # nodes, edges, history (undo/redo), selection, import/export
│
├── types/                # TypeScript interfaces
│   └── index.ts          # WorkflowNodeData variants, Store, API types
│
├── utils/                # Pure utilities
│   ├── graphUtils.ts     # validateWorkflow(), topologicalSort() (Kahn's algorithm)
│   ├── initialData.ts    # Default onboarding workflow
│   └── templates.ts      # 4 pre-built workflow templates
│
├── App.tsx               # Root: ReactFlow canvas + layout composition
└── main.tsx              # Boot: MSW service worker start, then render
```

### Key Design Decisions

**Single generic `WorkflowNode` component**  
Rather than registering 5 separate React Flow node types, a single `WorkflowNode` component reads `data.type` to render the correct visual. This means React Flow's `nodeTypes` table has exactly one entry, avoiding the common pitfall of node type re-registration on every render.

**Discriminated union for node data**  
`WorkflowNodeData` is a TypeScript discriminated union (`type: 'start' | 'task' | ...`). Each arm carries only its own fields, giving compile-time exhaustive checking in forms and the GraphUtils validator.

**Zustand store with functional `setEdges`**  
The store's `setEdges` accepts both a direct value and an updater function `(prev) => next`, mirroring React Flow's `addEdge` API. This avoids the stale-closure bug common in many React Flow + Zustand integrations.

**MSW v2 over JSON Server**  
MSW intercepts `fetch()` in the browser's Service Worker, requiring zero ports/processes. The simulation handler runs real graph algorithms (topological sort, DFS reachability) so returned data is structurally meaningful.

**History via snapshot array, not immutable diffing**  
Each `pushHistory()` snapshots nodes+edges into a fixed-length ring buffer (MAX=50). This is simple, effective, and easily serialisable.

---

## 🔍 Validation Rules

The `validateWorkflow()` function enforces:
- ✅ Exactly one Start node
- ✅ At least one End node
- ✅ Every non-Start node has ≥1 incoming edge
- ✅ Every non-End node has ≥1 outgoing edge
- ✅ All nodes reachable from Start (DFS traversal)
- ✅ Task nodes must have a non-empty title
- ✅ Automated Step nodes must have a selected action

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Del` / `Backspace` | Delete selected node |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+Shift+Z` | Redo (alternate) |
| `Escape` | Close simulation modal |

---

## ✅ Completed vs. Would Add With More Time

### Completed
- [x] All 5 node types with full configuration forms
- [x] Drag-and-drop canvas with React Flow
- [x] MSW mock API (GET /automations, POST /simulate)
- [x] Workflow simulation sandbox with animated timeline
- [x] Graph validation (structural + reachability)
- [x] Undo/Redo (50-step history)
- [x] Export/Import workflow JSON
- [x] Workflow templates (4 templates)
- [x] Editable workflow name in topbar
- [x] Custom SVG node icons per type
- [x] Snap-to-grid
- [x] Minimap
- [x] Keyboard shortcuts
- [x] TypeScript throughout with discriminated unions

### Would Add With More Time
- [ ] **Validation error badges** on canvas nodes (red indicator dot if node has issues)
- [ ] **Auto-layout** (e.g., Dagre/ELK based layouting button)
- [ ] **Inline edge labels** with condition expression editor
- [ ] **Node version history** (per-node changelog)
- [ ] **Conditional branching** — Yes/No edges from Approval nodes
- [ ] **Real-time collaboration** (CRDT-based using Yjs)
- [ ] **Workflow versioning** with named snapshots
- [ ] **Workflow search / filter** for large graphs
- [ ] **Dark/light theme toggle**
- [ ] **Accessibility audit** (ARIA labels, keyboard-navigable canvas)
- [ ] **Unit tests** (Vitest + React Testing Library for hooks and utils)
- [ ] **E2E tests** (Playwright)

---

## 🛠 Tech Stack

| Package | Purpose |
|---------|---------|
| `react` + `react-dom` | UI framework |
| `@xyflow/react` | Flow canvas, node/edge management |
| `zustand` | Global state management |
| `msw` | Mock Service Worker for API simulation |
| `typescript` | Type safety |
| `vite` | Build tool / dev server |

---

## 📝 Assumptions

1. **No persistence** — Workflow state lives in memory; refreshing resets to the default onboarding template.
2. **Single workflow** — The designer operates on one workflow at a time; multi-workflow management is out of scope.
3. **Single-direction flow** — Edges flow top→bottom; bidirectional edges are not prevented but not semantically supported.
4. **Mock durations** — Simulation step durations are random (50–350ms) to simulate realistic async behavior.
5. **Approver roles** are a fixed enum; real systems would fetch from an HRIS directory.
