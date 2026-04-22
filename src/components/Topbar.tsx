import { useCallback, useState, useRef } from 'react'
import { useWorkflowStore, useCanUndo, useCanRedo } from '@/store/workflowStore'
import styles from './Topbar.module.css'

interface Props {
  onSimulate: () => void
  simRunning: boolean
}

export function Topbar({ onSimulate, simRunning }: Props) {
  const { undo, redo, exportJSON, importJSON } = useWorkflowStore()
  const workflowName = useWorkflowStore((s) => s.workflowName)
  const setWorkflowName = useWorkflowStore((s) => s.setWorkflowName)
  const canUndo = useCanUndo()
  const canRedo = useCanRedo()

  const [editingName, setEditingName] = useState(false)
  const [nameValue, setNameValue] = useState(workflowName)
  const inputRef = useRef<HTMLInputElement>(null)

  const startEdit = () => {
    setNameValue(workflowName)
    setEditingName(true)
    setTimeout(() => inputRef.current?.select(), 30)
  }

  const commitEdit = () => {
    const trimmed = nameValue.trim()
    if (trimmed) setWorkflowName(trimmed)
    setEditingName(false)
  }

  const handleExport = useCallback(() => {
    const json = exportJSON()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${workflowName.replace(/\s+/g, '_')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [exportJSON, workflowName])

  const handleImport = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          importJSON(ev.target?.result as string)
        } catch {
          alert('Invalid workflow JSON file.')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }, [importJSON])

  return (
    <header className={styles.topbar}>
      {/* Brand */}
      <div className={styles.brand}>
        <div className={styles.logo}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M2 17l10 5 10-5" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M2 12l10 5 10-5" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
        </div>
        <span className={styles.brandName}>HR Flow</span>
      </div>

      <div className={styles.sep} />

      {/* Editable workflow name */}
      <div className={styles.titleArea}>
        {editingName ? (
          <input
            ref={inputRef}
            className={styles.titleInput}
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') setEditingName(false) }}
            maxLength={60}
            autoFocus
          />
        ) : (
          <button className={styles.titleBtn} onClick={startEdit} title="Click to rename">
            <span className={styles.titleText}>{workflowName}</span>
            <svg className={styles.editIcon} width="12" height="12" viewBox="0 0 24 24" fill="none">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
      </div>

      <div className={styles.spacer} />

      {/* Undo / Redo */}
      <div className={styles.group}>
        <button className={styles.iconBtn} onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M3 9h13a5 5 0 0 1 0 10H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7 5l-4 4 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <button className={styles.iconBtn} onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Y)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M21 9H8a5 5 0 0 0 0 10h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M17 5l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div className={styles.sep} />

      {/* Actions */}
      <div className={styles.actions}>
        <button className={styles.ghostBtn} onClick={handleImport} title="Import workflow from JSON">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Import
        </button>
        <button className={styles.ghostBtn} onClick={handleExport} title="Export workflow as JSON">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Export
        </button>
        <button
          id="btn-simulate"
          className={styles.simulateBtn}
          onClick={onSimulate}
          disabled={simRunning}
        >
          {simRunning ? (
            <>
              <span className={styles.spinner} />
              Simulating…
            </>
          ) : (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
              Run Simulation
            </>
          )}
        </button>
      </div>
    </header>
  )
}
