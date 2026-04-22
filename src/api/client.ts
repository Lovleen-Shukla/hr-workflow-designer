import type { AutomationAction, SimulationRequest, SimulationResult } from '@/types'

const BASE = '/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok && res.status !== 422) {
    throw new Error(`API error ${res.status}: ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

/**
 * Fetch all available automation actions.
 * Maps to GET /api/automations
 */
export async function fetchAutomations(): Promise<AutomationAction[]> {
  return request<AutomationAction[]>('/automations')
}

/**
 * Run a simulation of the given workflow graph.
 * Maps to POST /api/simulate
 */
export async function simulateWorkflow(
  payload: SimulationRequest
): Promise<SimulationResult> {
  return request<SimulationResult>('/simulate', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
