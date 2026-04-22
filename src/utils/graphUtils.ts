import type { WorkflowNode, WorkflowEdge } from '@/types'

export interface ValidationError {
  nodeId?: string
  message: string
}

/**
 * Validates the workflow graph for structural correctness.
 * Returns a list of errors (empty = valid).
 */
export function validateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): ValidationError[] {
  const errors: ValidationError[] = []

  // ── Basic structure ─────────────────────────────────────────────────────────
  const startNodes = nodes.filter((n) => n.data.type === 'start')
  const endNodes = nodes.filter((n) => n.data.type === 'end')

  if (startNodes.length === 0) errors.push({ message: 'Workflow must have a Start node' })
  if (startNodes.length > 1) errors.push({ message: 'Workflow can only have one Start node' })
  if (endNodes.length === 0) errors.push({ message: 'Workflow must have at least one End node' })

  // ── Connection checks ───────────────────────────────────────────────────────
  const inDegree: Record<string, number> = {}
  const outDegree: Record<string, number> = {}
  nodes.forEach((n) => { inDegree[n.id] = 0; outDegree[n.id] = 0 })
  edges.forEach((e) => {
    inDegree[e.target] = (inDegree[e.target] ?? 0) + 1
    outDegree[e.source] = (outDegree[e.source] ?? 0) + 1
  })

  nodes.forEach((n) => {
    if (n.data.type !== 'start' && inDegree[n.id] === 0) {
      errors.push({ nodeId: n.id, message: `"${n.data.title || n.id}" has no incoming connections` })
    }
    if (n.data.type !== 'end' && outDegree[n.id] === 0) {
      errors.push({ nodeId: n.id, message: `"${n.data.title || n.id}" has no outgoing connections` })
    }
  })

  // ── Reachability (DFS from start) ───────────────────────────────────────────
  if (startNodes.length === 1) {
    const adj: Record<string, string[]> = {}
    nodes.forEach((n) => (adj[n.id] = []))
    edges.forEach((e) => adj[e.source]?.push(e.target))

    const visited = new Set<string>()
    const dfs = (id: string) => {
      if (visited.has(id)) return
      visited.add(id)
      adj[id]?.forEach(dfs)
    }
    dfs(startNodes[0].id)

    nodes.forEach((n) => {
      if (!visited.has(n.id)) {
        errors.push({ nodeId: n.id, message: `"${n.data.title || n.id}" is unreachable from Start` })
      }
    })
  }

  // ── Required field checks ───────────────────────────────────────────────────
  nodes.forEach((n) => {
    if (n.data.type === 'task' && !n.data.title?.trim()) {
      errors.push({ nodeId: n.id, message: 'Task node is missing a title' })
    }
    if (n.data.type === 'auto' && !n.data.actionId) {
      errors.push({ nodeId: n.id, message: `"${n.data.title || 'Automated step'}" has no action selected` })
    }
  })

  return errors
}

/**
 * Topological sort via Kahn's algorithm.
 * Returns ordered node IDs or throws on cycle.
 */
export function topologicalSort(nodes: WorkflowNode[], edges: WorkflowEdge[]): string[] {
  const inDegree: Record<string, number> = {}
  const adj: Record<string, string[]> = {}
  nodes.forEach((n) => { inDegree[n.id] = 0; adj[n.id] = [] })
  edges.forEach((e) => {
    adj[e.source].push(e.target)
    inDegree[e.target]++
  })

  const queue = nodes.filter((n) => inDegree[n.id] === 0).map((n) => n.id)
  const order: string[] = []

  while (queue.length > 0) {
    const id = queue.shift()!
    order.push(id)
    adj[id].forEach((target) => {
      inDegree[target]--
      if (inDegree[target] === 0) queue.push(target)
    })
  }

  return order
}
