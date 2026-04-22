import { useEffect, useRef } from 'react'
import type { SimulationResult } from '@/types'
import { NODE_LABELS, NODE_COLORS } from '@/nodes/nodeConfig'
import { NODE_ICONS } from '@/nodes/NodeIcons'
import styles from './SandboxModal.module.css'

interface Props {
  result: SimulationResult | null
  running: boolean
  error: string | null
  onRerun: () => void
  onClose: () => void
}

export function SandboxModal({ result, running, error, onRerun, onClose }: Props) {
  const bodyRef = useRef<HTMLDivElement>(null)

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Scroll to bottom as steps appear
  useEffect(() => {
    if (result) {
      setTimeout(() => {
        bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' })
      }, 100)
    }
  }, [result])

  const totalNodes   = result?.steps.length ?? 0
  const totalDur     = result?.totalDurationMs ?? 0
  const hasErrors    = (result?.errors.length ?? 0) > 0

  return (
    <div
      className={styles.overlay}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Workflow Simulation">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <polygon points="5 3 19 12 5 21 5 3" fill="currentColor"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>Workflow Simulation</h2>
              <p className={styles.subtitle}>Step-by-step execution sandbox</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </header>

        {/* ── Body ────────────────────────────────────────────────────────── */}
        <div className={styles.body} ref={bodyRef}>

          {/* Loading */}
          {running && <LoadingState />}

          {/* Error banner */}
          {error && !running && (
            <div className={styles.errorBanner}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              {error}
            </div>
          )}

          {result && !running && (
            <>
              {/* ── Validation ─────────────────────────────── */}
              <section className={styles.section}>
                <div className={styles.sectionLabel}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                    <path d="M9 11l3 3L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Validation
                </div>
                {result.errors.length === 0 ? (
                  <div className={`${styles.validItem} ${styles.ok}`}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                      <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    All structural checks passed
                  </div>
                ) : (
                  result.errors.map((err, i) => (
                    <div key={i} className={`${styles.validItem} ${styles.err}`}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      {err}
                    </div>
                  ))
                )}
              </section>

              {/* ── Execution Log ─────────────────────────── */}
              {result.steps.length > 0 && (
                <section className={styles.section}>
                  <div className={styles.sectionLabel}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Execution Timeline
                  </div>
                  <div className={styles.stepList}>
                    {result.steps.map((step, i) => {
                      const color = NODE_COLORS[step.type]
                      const Icon  = NODE_ICONS[step.type]
                      return (
                        <div
                          key={step.nodeId}
                          className={styles.step}
                          style={{ animationDelay: `${i * 80}ms` } as React.CSSProperties}
                        >
                          {/* Left: number + connector */}
                          <div className={styles.stepLeft}>
                            <div className={styles.stepNum} style={{ borderColor: `${color}50`, color, background: `${color}10` }}>
                              {i + 1}
                            </div>
                            {i < result.steps.length - 1 && (
                              <div className={styles.connector} />
                            )}
                          </div>

                          {/* Right: content */}
                          <div className={styles.stepContent}>
                            <div className={styles.stepHeader}>
                              <div className={styles.stepIconWrap} style={{ background: `${color}12`, borderColor: `${color}25` }}>
                                <Icon size={11} color={color} />
                              </div>
                              <span className={styles.stepTitle}>{step.title}</span>
                              <span className={styles.stepType} style={{ background: `${color}18`, color }}>
                                {NODE_LABELS[step.type]}
                              </span>
                              <span className={styles.stepDuration}>{step.durationMs}ms</span>
                            </div>
                            <div className={styles.stepDesc}>{step.description}</div>
                            {step.detail && (
                              <div className={styles.stepDetail}>{step.detail}</div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </section>
              )}

              {/* ── Summary bar ─────────────────────────────── */}
              {result.success && result.steps.length > 0 && (
                <div className={styles.summaryBar}>
                  <StatChip icon="⬢" label="Steps" value={String(totalNodes)} />
                  <StatChip icon="⏱" label="Duration" value={`${totalDur}ms`} />
                  <StatChip icon="✓" label="Status" value="Passed" positive />
                </div>
              )}
            </>
          )}
        </div>

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <footer className={styles.footer}>
          <div className={styles.footerStatus}>
            {running && <span className={styles.runningText}>⏳ Simulating…</span>}
            {result && !running && result.success && !hasErrors && (
              <span className={styles.successText}>
                ✓ {totalNodes} steps — {totalDur}ms total
              </span>
            )}
            {result && !running && (!result.success || hasErrors) && (
              <span className={styles.errorText}>
                ✗ {result.errors.length} validation error{result.errors.length !== 1 ? 's' : ''} found
              </span>
            )}
          </div>
          <div className={styles.footerActions}>
            <button className={styles.rerunBtn} onClick={onRerun} disabled={running}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <polyline points="1 4 1 10 7 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {running ? 'Running…' : 'Re-run'}
            </button>
            <button className={styles.closeFooterBtn} onClick={onClose}>
              Close
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className={styles.loading}>
      <div className={styles.loadingBar}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={styles.loadingDot} style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
      <p className={styles.loadingText}>Running simulation…</p>
      <p className={styles.loadingSubtext}>Validating structure and executing workflow steps</p>
    </div>
  )
}

function StatChip({ icon, label, value, positive }: { icon: string; label: string; value: string; positive?: boolean }) {
  return (
    <div className={`${styles.statChip} ${positive ? styles.statPositive : ''}`}>
      <span className={styles.statIcon}>{icon}</span>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue}>{value}</span>
    </div>
  )
}
