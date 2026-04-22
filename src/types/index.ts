// ─── Node Data Types ──────────────────────────────────────────────────────────

export type NodeType = 'start' | 'task' | 'approval' | 'auto' | 'end'

export interface KVPair {
  k: string
  v: string
}

export interface StartNodeData {
  type: 'start'
  title: string
  metadata: KVPair[]
}

export interface TaskNodeData {
  type: 'task'
  title: string
  description: string
  assignee: string
  dueDate: string
  customFields: KVPair[]
}

export interface ApprovalNodeData {
  type: 'approval'
  title: string
  approverRole: 'Manager' | 'HRBP' | 'Director' | 'VP' | 'C-Suite'
  threshold: number // auto-approve after N days; 0 = disabled
}

export interface AutoNodeData {
  type: 'auto'
  title: string
  actionId: string
  actionParams: Record<string, string>
}

export interface EndNodeData {
  type: 'end'
  title: string
  showSummary: boolean
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutoNodeData
  | EndNodeData

// ─── API Types ────────────────────────────────────────────────────────────────

export interface AutomationAction {
  id: string
  label: string
  params: string[]
}

export interface SimulationStep {
  nodeId: string
  title: string
  type: NodeType
  status: 'done' | 'skipped' | 'error'
  description: string
  detail?: string
  durationMs: number
}

export interface SimulationResult {
  success: boolean
  errors: string[]
  steps: SimulationStep[]
  totalDurationMs: number
}

export interface SimulationRequest {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

// ─── React Flow Extended Types ────────────────────────────────────────────────

import type { Node, Edge } from '@xyflow/react'

export type WorkflowNode = Node<WorkflowNodeData>
export type WorkflowEdge = Edge

// ─── Store Types ──────────────────────────────────────────────────────────────

export interface WorkflowStore {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  selectedNodeId: string | null
  workflowName: string
  history: Array<{ nodes: WorkflowNode[]; edges: WorkflowEdge[] }>
  historyIndex: number

  // Node mutations
  setNodes: (nodes: WorkflowNode[]) => void
  setEdges: (edges: WorkflowEdge[] | ((prev: WorkflowEdge[]) => WorkflowEdge[])) => void
  setWorkflowName: (name: string) => void
  updateNodeData: (id: string, data: WorkflowNodeData) => void
  deleteNode: (id: string) => void

  // Selection
  selectNode: (id: string | null) => void

  // History
  pushHistory: () => void
  undo: () => void
  redo: () => void

  // Import / Export
  exportJSON: () => string
  importJSON: (json: string) => void
}
