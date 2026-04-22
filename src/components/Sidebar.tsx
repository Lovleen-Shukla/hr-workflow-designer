import { useState } from 'react'
import { useWorkflowStore } from '@/store/workflowStore'
import { useDragDrop } from '@/hooks/useDragDrop'
import { NODE_COLORS, NODE_LABELS, NODE_DESCRIPTIONS, SIDEBAR_NODES } from '@/nodes/nodeConfig'
import { NODE_ICONS } from '@/nodes/NodeIcons'
import { WORKFLOW_TEMPLATES } from '@/utils/templates'
import type { NodeType } from '@/types'
import styles from './Sidebar.module.css'

export function Sidebar() {
  const nodes = useWorkflowStore((s) => s.nodes)
  const edges  = useWorkflowStore((s) => s.edges)
  const importJSON     = useWorkflowStore((s) => s.importJSON)
  const { onDragStart } = useDragDrop()

  const [activeTab, setActiveTab] = useState<'nodes' | 'templates'>('nodes')

  const counts = Object.fromEntries(
    (['start', 'task', 'approval', 'auto', 'end'] as NodeType[]).map((t) => [
      t,
      nodes.filter((n) => n.data.type === t).length,
    ])
  )

  const handleTemplate = (index: number) => {
    const tpl = WORKFLOW_TEMPLATES[index]
    if (!tpl) return
    importJSON(JSON.stringify({ workflowName: tpl.name, nodes: tpl.nodes, edges: tpl.edges }))
  }

  return (
    <aside className={styles.sidebar}>
      {/* Tab bar */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'nodes' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('nodes')}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
            <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
            <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
            <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
          </svg>
          Nodes
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'templates' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('templates')}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
            <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
          </svg>
          Templates
        </button>
      </div>

      {activeTab === 'nodes' ? (
        <>
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Drag to canvas</div>
            <div className={styles.nodeList}>
              {SIDEBAR_NODES.map((type) => {
                const Icon = NODE_ICONS[type]
                const color = NODE_COLORS[type]
                return (
                  <div
                    key={type}
                    id={`drag-${type}`}
                    className={styles.nodeItem}
                    draggable
                    onDragStart={onDragStart(type)}
                    title={`Drag to add ${NODE_LABELS[type]} node`}
                  >
                    <div className={styles.nodeIcon} style={{ background: `${color}18`, borderColor: `${color}30` }}>
                      <Icon size={14} color={color} />
                    </div>
                    <div className={styles.itemText}>
                      <div className={styles.itemLabel}>{NODE_LABELS[type]}</div>
                      <div className={styles.itemDesc}>{NODE_DESCRIPTIONS[type]}</div>
                    </div>
                    {counts[type] > 0 && (
                      <div className={styles.count} style={{ background: `${color}18`, color }}>
                        {counts[type]}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className={styles.divider} />

          <div className={styles.section}>
            <div className={styles.sectionLabel}>Canvas Stats</div>
            <div className={styles.statsGrid}>
              <Stat label="Nodes" value={nodes.length} />
              <Stat label="Edges" value={edges.length} />
            </div>
          </div>

          <div className={styles.divider} />

          <div className={styles.section}>
            <div className={styles.hint}>
              <div className={styles.hintRow}>
                <kbd className={styles.kbd}>Drag</kbd> Add node to canvas
              </div>
              <div className={styles.hintRow}>
                <kbd className={styles.kbd}>Click</kbd> Select &amp; configure
              </div>
              <div className={styles.hintRow}>
                <kbd className={styles.kbd}>Del</kbd> Remove selected node
              </div>
              <div className={styles.hintRow}>
                <kbd className={styles.kbd}>Ctrl+Z</kbd> Undo
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className={styles.section}>
          <div className={styles.sectionLabel}>Quick Start Templates</div>
          <div className={styles.templateList}>
            {WORKFLOW_TEMPLATES.map((tpl, i) => (
              <button key={tpl.name} className={styles.templateCard} onClick={() => handleTemplate(i)}>
                <div className={styles.templateIcon}>{tpl.icon}</div>
                <div className={styles.templateText}>
                  <div className={styles.templateName}>{tpl.name}</div>
                  <div className={styles.templateDesc}>{tpl.description}</div>
                </div>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className={styles.templateArrow}>
                  <polyline points="9 18 15 12 9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className={styles.stat}>
      <div className={styles.statValue}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  )
}
