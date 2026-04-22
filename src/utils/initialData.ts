import { MarkerType } from '@xyflow/react'
import type { WorkflowNode, WorkflowEdge } from '@/types'

export const INITIAL_NODES: WorkflowNode[] = [
  {
    id: 'start-1',
    type: 'workflowNode',
    position: { x: 320, y: 40 },
    data: {
      type: 'start',
      title: 'Start Onboarding',
      metadata: [{ k: 'trigger', v: 'hire_date' }],
    },
  },
  {
    id: 'task-1',
    type: 'workflowNode',
    position: { x: 100, y: 180 },
    data: {
      type: 'task',
      title: 'Collect Documents',
      description: 'Gather ID, tax forms, and signed contracts from the new hire.',
      assignee: 'HR Coordinator',
      dueDate: '',
      customFields: [{ k: 'priority', v: 'high' }],
    },
  },
  {
    id: 'approval-1',
    type: 'workflowNode',
    position: { x: 540, y: 180 },
    data: {
      type: 'approval',
      title: 'Manager Sign-off',
      approverRole: 'Manager',
      threshold: 3,
    },
  },
  {
    id: 'auto-1',
    type: 'workflowNode',
    position: { x: 320, y: 340 },
    data: {
      type: 'auto',
      title: 'Send Welcome Email',
      actionId: 'send_email',
      actionParams: {
        to: '{{new_hire.email}}',
        subject: 'Welcome to the team!',
        body: 'We are excited to have you join us.',
      },
    },
  },
  {
    id: 'end-1',
    type: 'workflowNode',
    position: { x: 320, y: 480 },
    data: {
      type: 'end',
      title: 'Onboarding Complete',
      showSummary: true,
    },
  },
]

const arrow = { type: MarkerType.ArrowClosed, color: '#334155' }

export const INITIAL_EDGES: WorkflowEdge[] = [
  { id: 'e1', source: 'start-1', target: 'task-1', markerEnd: arrow },
  { id: 'e2', source: 'start-1', target: 'approval-1', markerEnd: arrow },
  { id: 'e3', source: 'task-1', target: 'auto-1', markerEnd: arrow },
  { id: 'e4', source: 'approval-1', target: 'auto-1', markerEnd: arrow },
  { id: 'e5', source: 'auto-1', target: 'end-1', markerEnd: arrow },
]

export function makeNodeId(type: string): string {
  return `${type}-${Date.now().toString(36)}`
}
