import { useState, useEffect } from 'react'
import { fetchAutomations } from '@/api/client'
import type { AutomationAction } from '@/types'

interface UseAutomationsReturn {
  automations: AutomationAction[]
  loading: boolean
  error: string | null
}

/**
 * Fetches available automation actions from the mock API.
 * Caches the result for the lifetime of the component tree.
 */
export function useAutomations(): UseAutomationsReturn {
  const [automations, setAutomations] = useState<AutomationAction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    fetchAutomations()
      .then((data) => {
        if (!cancelled) {
          setAutomations(data)
          setLoading(false)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load automations')
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, [])

  return { automations, loading, error }
}
