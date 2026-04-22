import { http, HttpResponse, delay } from 'msw'
import type { AutomationAction, SimulationRequest, SimulationResult, SimulationStep } from '@/types'
import { validateWorkflow, topologicalSort } from '@/utils/graphUtils'

// ── Mock data ──────────────────────────────────────────────────────────────────

const AUTOMATION_ACTIONS: AutomationAction[] = [
  { id: 'send_email',    label: 'Send Email',               params: ['to', 'subject', 'body'] },
  { id: 'generate_doc',  label: 'Generate Document',         params: ['template', 'recipient'] },
  { id: 'notify_slack',  label: 'Notify Slack',             params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create HRIS Ticket',       params: ['title', 'priority'] },
  { id: 'update_record', label: 'Update Employee Record',    params: ['field', 'value'] },
  { id: 'schedule_meet', label: 'Schedule Meeting',         params: ['attendees', 'date', 'agenda'] },
  { id: 'assign_badge',  label: 'Assign Security Badge',    params: ['zone', 'expiry'] },
]

// ── Handlers ───────────────────────────────────────────────────────────────────

export const handlers = [
  /**
   * GET /api/automations
   * Returns the list of available automated actions.
   */
  http.get('/api/automations', async () => {
    await delay(150)
    return HttpResponse.json(AUTOMATION_ACTIONS)
  }),

  /**
   * POST /api/simulate
   * Accepts a workflow graph and returns a mock step-by-step execution log.
   */
  http.post('/api/simulate', async ({ request }) => {
    await delay(500)

    const body = (await request.json()) as SimulationRequest
    const { nodes, edges } = body

    const errors = validateWorkflow(nodes, edges)

    if (errors.length > 0) {
      const result: SimulationResult = {
        success: false,
        errors: errors.map((e) => e.message),
        steps: [],
        totalDurationMs: 0,
      }
      return HttpResponse.json(result, { status: 422 })
    }

    const order = topologicalSort(nodes, edges)
    const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]))

    const TYPE_DESCRIPTIONS: Record<string, string> = {
      start:    'Workflow triggered — initializing context',
      task:     'Task dispatched to assignee',
      approval: 'Approval request sent',
      auto:     'Automation action executed',
      end:      'Workflow reached completion',
    }

    const steps: SimulationStep[] = order.map((id) => {
      const n = nodeMap[id]
      if (!n) return null as unknown as SimulationStep

      let detail: string | undefined
      if (n.data.type === 'task')     detail = `Assigned to: ${n.data.assignee || 'Unassigned'}`
      if (n.data.type === 'approval') detail = `Approver role: ${n.data.approverRole}`
      if (n.data.type === 'auto')     detail = `Action: ${n.data.actionId || 'none'}`
      if (n.data.type === 'end' && n.data.showSummary) detail = 'Summary report generated'

      return {
        nodeId: id,
        title: n.data.title || id,
        type: n.data.type,
        status: 'done',
        description: TYPE_DESCRIPTIONS[n.data.type] ?? 'Step executed',
        detail,
        durationMs: Math.floor(Math.random() * 300) + 50,
      }
    }).filter(Boolean)

    const result: SimulationResult = {
      success: true,
      errors: [],
      steps,
      totalDurationMs: steps.reduce((acc, s) => acc + s.durationMs, 0),
    }

    return HttpResponse.json(result)
  }),
]
