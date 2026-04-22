import type { NodeType } from '@/types'

export const NODE_COLORS: Record<NodeType, string> = {
  start:    '#10b981',
  task:     '#6366f1',
  approval: '#f59e0b',
  auto:     '#06b6d4',
  end:      '#f87171',
}

export const NODE_LABELS: Record<NodeType, string> = {
  start:    'Start',
  task:     'Task',
  approval: 'Approval',
  auto:     'Automated',
  end:      'End',
}

export const NODE_DESCRIPTIONS: Record<NodeType, string> = {
  start:    'Workflow entry point',
  task:     'Human task step',
  approval: 'Approval / review step',
  auto:     'System-triggered action',
  end:      'Workflow completion',
}

/** Sidebar palette — what the user drags from */
export const SIDEBAR_NODES: NodeType[] = ['start', 'task', 'approval', 'auto', 'end']
