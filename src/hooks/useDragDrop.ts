import { useCallback, useRef } from 'react'
import { useReactFlow } from '@xyflow/react'
import { useWorkflowStore } from '@/store/workflowStore'
import { makeNodeId } from '@/utils/initialData'
import type { NodeType, WorkflowNodeData } from '@/types'

const DEFAULT_DATA: Record<NodeType, Omit<WorkflowNodeData, 'type'>> = {
  start:    { title: 'Start', metadata: [] },
  task:     { title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] },
  approval: { title: 'Approval', approverRole: 'Manager', threshold: 0 },
  auto:     { title: 'Automation', actionId: '', actionParams: {} },
  end:      { title: 'Workflow End', showSummary: false },
}

/**
 * Provides drag event handlers for the React Flow canvas.
 * Converts screen coordinates to flow position on drop.
 */
export function useDragDrop() {
  const { screenToFlowPosition } = useReactFlow()
  const { setNodes, nodes, pushHistory } = useWorkflowStore()
  const dragType = useRef<NodeType | null>(null)

  const onDragStart = useCallback((type: NodeType) => {
    return (e: React.DragEvent) => {
      dragType.current = type
      e.dataTransfer.effectAllowed = 'move'
    }
  }, [])

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const type = dragType.current
    if (!type) return

    const position = screenToFlowPosition({ x: e.clientX, y: e.clientY })
    const id = makeNodeId(type)
    const defaults = DEFAULT_DATA[type]

    pushHistory()
    setNodes([
      ...nodes,
      {
        id,
        type: 'workflowNode',
        position,
        data: { type, ...defaults } as WorkflowNodeData,
      },
    ])
  }, [screenToFlowPosition, nodes, setNodes, pushHistory])

  return { onDragStart, onDragOver, onDrop }
}
