import { useCallback, useEffect, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  ReactFlowProvider,
  MarkerType,
  BackgroundVariant,
} from '@xyflow/react'
import type { Connection } from '@xyflow/react'

import { useWorkflowStore, useSelectedNode } from '@/store/workflowStore'
import { useDragDrop } from '@/hooks/useDragDrop'
import { useSimulation } from '@/hooks/useSimulation'

import { WorkflowNode } from '@/nodes/WorkflowNode'
import { NODE_COLORS } from '@/nodes/nodeConfig'

import { Topbar }        from '@/components/Topbar'
import { Sidebar }       from '@/components/Sidebar'
import { NodeFormPanel } from '@/forms/NodeFormPanel'
import { SandboxModal }  from '@/sandbox/SandboxModal'

import type { WorkflowNode as WFNode, WorkflowNodeData } from '@/types'

import '@xyflow/react/dist/style.css'
import styles from './App.module.css'

// Register custom node types once outside component to avoid re-registration
const nodeTypes = { workflowNode: WorkflowNode }

const defaultEdgeOptions = {
  markerEnd: { type: MarkerType.ArrowClosed, color: '#243350' },
  style: { stroke: '#243350', strokeWidth: 1.5 },
  type: 'smoothstep',
}

function WorkflowCanvas() {
  const {
    nodes, edges,
    onNodesChange, onEdgesChange,
    setEdges, pushHistory,
    selectNode, selectedNodeId,
    updateNodeData, deleteNode,
  } = useWorkflowStore()

  const selectedNode = useSelectedNode()
  const { onDragOver, onDrop } = useDragDrop()
  const { result, running, error, run, reset } = useSimulation()

  const [sandboxOpen, setSandboxOpen] = useState(false)

  // Open sandbox when sim starts or finishes
  useEffect(() => {
    if (running || result || error) setSandboxOpen(true)
  }, [running, result, error])

  const handleCloseSandbox = useCallback(() => {
    setSandboxOpen(false)
    reset()
  }, [reset])

  // ── Connections ─────────────────────────────────────────────────────────────
  const onConnect = useCallback((params: Connection) => {
    pushHistory()
    setEdges((eds) =>
      addEdge({ ...params, ...defaultEdgeOptions }, eds)
    )
  }, [setEdges, pushHistory])

  // ── Node click / pane click ──────────────────────────────────────────────────
  const onNodeClick = useCallback((_: React.MouseEvent, node: WFNode) => {
    selectNode(node.id)
  }, [selectNode])

  const onPaneClick = useCallback(() => selectNode(null), [selectNode])

  // ── Keyboard shortcuts ───────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNodeId) {
        deleteNode(selectedNodeId)
      }
      if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        useWorkflowStore.getState().undo()
      }
      if ((e.key === 'y' && (e.ctrlKey || e.metaKey)) ||
          (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)) {
        useWorkflowStore.getState().redo()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [selectedNodeId, deleteNode])

  // ── Simulate ─────────────────────────────────────────────────────────────────
  const handleSimulate = useCallback(() => {
    setSandboxOpen(true)
    run(nodes, edges)
  }, [run, nodes, edges])

  // ── Node form updates ─────────────────────────────────────────────────────────
  const handleNodeUpdate = useCallback((data: WorkflowNodeData) => {
    if (selectedNodeId) updateNodeData(selectedNodeId, data)
  }, [selectedNodeId, updateNodeData])

  const handleNodeDelete = useCallback((id: string) => {
    deleteNode(id)
  }, [deleteNode])

  return (
    <div className={styles.app}>
      <Topbar onSimulate={handleSimulate} simRunning={running} />

      <div className={styles.workspace}>
        <Sidebar />

        <div className={styles.canvasWrap}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            defaultEdgeOptions={defaultEdgeOptions}
            connectionLineStyle={{ stroke: '#6366f1', strokeWidth: 2, strokeDasharray: '6 4' }}
            fitView
            fitViewOptions={{ padding: 0.3 }}
            deleteKeyCode={null}
            snapToGrid
            snapGrid={[16, 16]}
            proOptions={{ hideAttribution: true }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={28}
              size={0.8}
              color="rgba(99,102,241,0.08)"
            />
            <Controls
              style={{ bottom: 24, left: 24 }}
              showInteractive={false}
            />
            <MiniMap
              nodeColor={(n) => NODE_COLORS[(n.data as WorkflowNodeData)?.type ?? 'task']}
              style={{ bottom: 24, right: 24, width: 140, height: 90 }}
              maskColor="rgba(8,13,26,0.7)"
              nodeStrokeWidth={0}
            />
          </ReactFlow>
        </div>

        <NodeFormPanel
          node={selectedNode}
          onClose={() => selectNode(null)}
          onUpdate={handleNodeUpdate}
          onDelete={handleNodeDelete}
        />
      </div>

      {sandboxOpen && (
        <SandboxModal
          result={result}
          running={running}
          error={error}
          onRerun={handleSimulate}
          onClose={handleCloseSandbox}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <ReactFlowProvider>
      <WorkflowCanvas />
    </ReactFlowProvider>
  )
}
