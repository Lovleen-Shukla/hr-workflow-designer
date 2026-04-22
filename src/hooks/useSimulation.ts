import { useState, useCallback } from 'react'
import { simulateWorkflow } from '@/api/client'
import type { SimulationResult, WorkflowNode, WorkflowEdge } from '@/types'

interface UseSimulationReturn {
  result: SimulationResult | null
  running: boolean
  error: string | null
  run: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => Promise<void>
  reset: () => void
}

/**
 * Manages the lifecycle of a workflow simulation.
 * Handles loading, error, and result state.
 */
export function useSimulation(): UseSimulationReturn {
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async (nodes: WorkflowNode[], edges: WorkflowEdge[]) => {
    setRunning(true)
    setError(null)
    setResult(null)

    try {
      const res = await simulateWorkflow({ nodes, edges })
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed')
    } finally {
      setRunning(false)
    }
  }, [])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return { result, running, error, run, reset }
}
