import type { WorkflowNode, WorkflowNodeData } from '@/types'
import { NODE_COLORS, NODE_LABELS } from '@/nodes/nodeConfig'
import { NODE_ICONS } from '@/nodes/NodeIcons'
import { StartForm }    from './StartForm'
import { TaskForm }     from './TaskForm'
import { ApprovalForm } from './ApprovalForm'
import { AutoForm }     from './AutoForm'
import { EndForm }      from './EndForm'
import styles from './NodeFormPanel.module.css'

interface Props {
  node: WorkflowNode | null
  onClose: () => void
  onUpdate: (data: WorkflowNodeData) => void
  onDelete: (id: string) => void
}

export function NodeFormPanel({ node, onClose, onUpdate, onDelete }: Props) {
  if (!node) {
    return (
      <aside className={styles.panel}>
        <div className={styles.empty}>
          <div className={styles.emptyGlyph}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="#1e2d47" strokeWidth="1.5"/>
              <path d="M9 9a3 3 0 0 1 6 0c0 2-3 3-3 3" stroke="#1e2d47" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="12" cy="17" r="0.5" fill="#1e2d47" stroke="#1e2d47"/>
            </svg>
          </div>
          <p className={styles.emptyTitle}>No node selected</p>
          <p className={styles.emptySub}>Click a node on the canvas to configure it</p>
        </div>
      </aside>
    )
  }

  const { data } = node
  const color = NODE_COLORS[data.type]
  const label = NODE_LABELS[data.type]
  const Icon  = NODE_ICONS[data.type]

  return (
    <aside className={styles.panel}>
      <header className={styles.header} style={{ '--node-color': color } as React.CSSProperties}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIcon} style={{ background: `${color}18`, borderColor: `${color}30` }}>
            <Icon size={14} color={color} />
          </div>
          <div>
            <div className={styles.badge} style={{ color, background: `${color}14` }}>
              {label} Node
            </div>
            <h2 className={styles.title}>Configure</h2>
          </div>
        </div>
        <button className={styles.closeBtn} onClick={onClose} title="Close panel" aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </header>

      <div className={styles.body}>
        {/* Node ID */}
        <div className={styles.idRow}>
          <span className={styles.idLabel}>ID</span>
          <code className={styles.idValue}>{node.id}</code>
        </div>

        <div className={styles.divider} />

        {/* Render the form matching the node type */}
        {data.type === 'start'    && <StartForm    data={data} onChange={onUpdate} />}
        {data.type === 'task'     && <TaskForm     data={data} onChange={onUpdate} />}
        {data.type === 'approval' && <ApprovalForm data={data} onChange={onUpdate} />}
        {data.type === 'auto'     && <AutoForm     data={data} onChange={onUpdate} />}
        {data.type === 'end'      && <EndForm      data={data} onChange={onUpdate} />}
      </div>

      <footer className={styles.footer}>
        <button
          className={styles.deleteBtn}
          onClick={() => onDelete(node.id)}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Delete Node
        </button>
      </footer>
    </aside>
  )
}
