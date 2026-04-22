import { create } from 'zustand'
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react'
import type { NodeChange, EdgeChange } from '@xyflow/react'
import type { WorkflowStore, WorkflowNode, WorkflowEdge, WorkflowNodeData } from '@/types'
import { INITIAL_NODES, INITIAL_EDGES } from '@/utils/initialData'

const MAX_HISTORY = 50

export const useWorkflowStore = create<
  WorkflowStore &
  {
    onNodesChange: (changes: NodeChange<WorkflowNode>[]) => void
    onEdgesChange: (changes: EdgeChange<WorkflowEdge>[]) => void
  }
>((set, get) => ({
  nodes: INITIAL_NODES,
  edges: INITIAL_EDGES,
  selectedNodeId: null,
  workflowName: 'Employee Onboarding',
  history: [{ nodes: INITIAL_NODES, edges: INITIAL_EDGES }],
  historyIndex: 0,

  // ── React Flow change handlers ──────────────────────────────────────────────
  onNodesChange: (changes) => {
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) }))
  },

  onEdgesChange: (changes) => {
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) }))
  },

  // ── Setters ─────────────────────────────────────────────────────────────────
  setNodes: (nodes) => set({ nodes }),

  setEdges: (fn) => set((s) => ({ edges: typeof fn === 'function' ? fn(s.edges) : fn })),

  setWorkflowName: (name) => set({ workflowName: name }),

  updateNodeData: (id, data) => {
    get().pushHistory()
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data } : n
      ),
    }))
  },

  deleteNode: (id) => {
    get().pushHistory()
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: s.selectedNodeId === id ? null : s.selectedNodeId,
    }))
  },

  // ── Selection ────────────────────────────────────────────────────────────────
  selectNode: (id) => set({ selectedNodeId: id }),

  // ── History (undo/redo) ──────────────────────────────────────────────────────
  pushHistory: () => {
    const { nodes, edges, history, historyIndex } = get()
    const snapshot = { nodes: [...nodes], edges: [...edges] }
    const newHistory = [...history.slice(0, historyIndex + 1), snapshot].slice(-MAX_HISTORY)
    set({ history: newHistory, historyIndex: newHistory.length - 1 })
  },

  undo: () => {
    const { history, historyIndex } = get()
    if (historyIndex <= 0) return
    const prev = history[historyIndex - 1]
    set({ nodes: prev.nodes, edges: prev.edges, historyIndex: historyIndex - 1 })
  },

  redo: () => {
    const { history, historyIndex } = get()
    if (historyIndex >= history.length - 1) return
    const next = history[historyIndex + 1]
    set({ nodes: next.nodes, edges: next.edges, historyIndex: historyIndex + 1 })
  },

  // ── Import / Export ──────────────────────────────────────────────────────────
  exportJSON: () => {
    const { nodes, edges, workflowName } = get()
    return JSON.stringify({ workflowName, nodes, edges }, null, 2)
  },

  importJSON: (json) => {
    try {
      const parsed = JSON.parse(json) as { workflowName?: string; nodes: WorkflowNode[]; edges: WorkflowEdge[] }
      if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
        throw new Error('Invalid workflow JSON structure')
      }
      get().pushHistory()
      set({
        nodes: parsed.nodes,
        edges: parsed.edges,
        selectedNodeId: null,
        workflowName: parsed.workflowName ?? 'Imported Workflow',
      })
    } catch (e) {
      console.error('Import failed:', e)
      throw e
    }
  },
}))

// ── Derived selectors (use these instead of raw store access) ─────────────────
export const useSelectedNode = () =>
  useWorkflowStore((s) => s.nodes.find((n) => n.id === s.selectedNodeId) ?? null)

export const useCanUndo = () => useWorkflowStore((s) => s.historyIndex > 0)
export const useCanRedo = () =>
  useWorkflowStore((s) => s.historyIndex < s.history.length - 1)
