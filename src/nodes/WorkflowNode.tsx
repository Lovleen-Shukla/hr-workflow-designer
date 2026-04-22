import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import type { NodeProps } from '@xyflow/react'
import type { WorkflowNodeData } from '@/types'
import { NODE_COLORS, NODE_LABELS } from './nodeConfig'
import { NODE_ICONS } from './NodeIcons'
import styles from './WorkflowNode.module.css'

export const WorkflowNode = memo(function WorkflowNode({
  data,
  selected,
}: NodeProps & { data: WorkflowNodeData }) {
  const color = NODE_COLORS[data.type]
  const label = NODE_LABELS[data.type]
  const Icon  = NODE_ICONS[data.type]

  const subtitle = getSubtitle(data)
  const meta     = getMeta(data)

  return (
    <div
      className={`${styles.node} ${styles[data.type]} ${selected ? styles.selected : ''}`}
      style={{ '--node-color': color } as React.CSSProperties}
    >
      {/* Left accent bar */}
      <div className={styles.accent} />

      {/* Target handle – except Start */}
      {data.type !== 'start' && (
        <Handle type="target" position={Position.Top} className={styles.handle} id="target-top" />
      )}

      {/* Header row */}
      <div className={styles.header}>
        <div className={styles.iconWrap}>
          <Icon size={13} color={color} />
        </div>
        <span className={styles.badge}>{label}</span>
      </div>

      {/* Title */}
      <div className={styles.title}>{data.title || 'Untitled'}</div>

      {/* Subtitle */}
      {subtitle && <div className={styles.subtitle}>{subtitle}</div>}

      {/* Meta chips */}
      {meta.length > 0 && (
        <div className={styles.metaRow}>
          {meta.map((m) => (
            <span key={m.k} className={styles.chip}>
              <span className={styles.chipKey}>{m.k}</span>
              <span className={styles.chipVal}>{m.v}</span>
            </span>
          ))}
        </div>
      )}

      {/* Source handle – except End */}
      {data.type !== 'end' && (
        <Handle type="source" position={Position.Bottom} className={styles.handle} id="source-bottom" />
      )}
    </div>
  )
})

function getSubtitle(data: WorkflowNodeData): string {
  switch (data.type) {
    case 'task':     return data.assignee ? `→ ${data.assignee}` : ''
    case 'approval': return `${data.approverRole}${data.threshold > 0 ? ` · auto ${data.threshold}d` : ''}`
    case 'auto':     return data.actionId ? `⚡ ${data.actionId.replace(/_/g, ' ')}` : 'No action set'
    case 'end':      return data.showSummary ? '📋 Summary enabled' : ''
    default:         return ''
  }
}

function getMeta(data: WorkflowNodeData): Array<{ k: string; v: string }> {
  if (data.type === 'task' && data.dueDate) return [{ k: 'due', v: data.dueDate }]
  if (data.type === 'start' && data.metadata.length > 0) return data.metadata.slice(0, 2)
  return []
}
