import { MarkerType } from '@xyflow/react'
import type { WorkflowNode, WorkflowEdge } from '@/types'

const arrow = { type: MarkerType.ArrowClosed, color: '#243350' }

interface WorkflowTemplate {
  name: string
  description: string
  icon: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

export const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    name: 'Employee Onboarding',
    description: 'New hire document collection through welcome',
    icon: '🎉',
    nodes: [
      {
        id: 'start-1', type: 'workflowNode', position: { x: 300, y: 40 },
        data: { type: 'start', title: 'Start Onboarding', metadata: [{ k: 'trigger', v: 'hire_date' }] },
      },
      {
        id: 'task-1', type: 'workflowNode', position: { x: 100, y: 175 },
        data: { type: 'task', title: 'Collect Documents', description: 'ID, tax forms, contracts', assignee: 'HR Coordinator', dueDate: '', customFields: [{ k: 'priority', v: 'high' }] },
      },
      {
        id: 'approval-1', type: 'workflowNode', position: { x: 500, y: 175 },
        data: { type: 'approval', title: 'Manager Sign-off', approverRole: 'Manager', threshold: 3 },
      },
      {
        id: 'auto-1', type: 'workflowNode', position: { x: 300, y: 330 },
        data: { type: 'auto', title: 'Send Welcome Email', actionId: 'send_email', actionParams: { to: '{{new_hire.email}}', subject: 'Welcome!', body: 'We are excited to have you.' } },
      },
      {
        id: 'auto-2', type: 'workflowNode', position: { x: 100, y: 470 },
        data: { type: 'auto', title: 'Assign Badge Access', actionId: 'assign_badge', actionParams: { zone: 'General', expiry: '2027-01-01' } },
      },
      {
        id: 'end-1', type: 'workflowNode', position: { x: 300, y: 470 },
        data: { type: 'end', title: 'Onboarding Complete', showSummary: true },
      },
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'task-1', markerEnd: arrow },
      { id: 'e2', source: 'start-1', target: 'approval-1', markerEnd: arrow },
      { id: 'e3', source: 'task-1', target: 'auto-1', markerEnd: arrow },
      { id: 'e4', source: 'approval-1', target: 'auto-1', markerEnd: arrow },
      { id: 'e5', source: 'auto-1', target: 'auto-2', markerEnd: arrow },
      { id: 'e6', source: 'auto-2', target: 'end-1', markerEnd: arrow },
    ],
  },
  {
    name: 'Leave Approval',
    description: 'Leave request with manager and HRBP approval',
    icon: '🏖️',
    nodes: [
      {
        id: 'start-1', type: 'workflowNode', position: { x: 300, y: 40 },
        data: { type: 'start', title: 'Leave Request Submitted', metadata: [{ k: 'type', v: 'leave_form' }] },
      },
      {
        id: 'task-1', type: 'workflowNode', position: { x: 300, y: 170 },
        data: { type: 'task', title: 'Employee Fills Form', description: 'Leave type, dates, reason', assignee: 'Employee', dueDate: '', customFields: [] },
      },
      {
        id: 'approval-1', type: 'workflowNode', position: { x: 100, y: 310 },
        data: { type: 'approval', title: 'Manager Approval', approverRole: 'Manager', threshold: 2 },
      },
      {
        id: 'approval-2', type: 'workflowNode', position: { x: 500, y: 310 },
        data: { type: 'approval', title: 'HRBP Review', approverRole: 'HRBP', threshold: 5 },
      },
      {
        id: 'auto-1', type: 'workflowNode', position: { x: 300, y: 450 },
        data: { type: 'auto', title: 'Notify Employee', actionId: 'send_email', actionParams: { to: '{{employee.email}}', subject: 'Leave Status Update' } },
      },
      {
        id: 'auto-2', type: 'workflowNode', position: { x: 300, y: 570 },
        data: { type: 'auto', title: 'Update HR System', actionId: 'update_record', actionParams: { field: 'leave_balance', value: '{{days_taken}}' } },
      },
      {
        id: 'end-1', type: 'workflowNode', position: { x: 300, y: 690 },
        data: { type: 'end', title: 'Leave Processed', showSummary: false },
      },
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'task-1', markerEnd: arrow },
      { id: 'e2', source: 'task-1', target: 'approval-1', markerEnd: arrow },
      { id: 'e3', source: 'task-1', target: 'approval-2', markerEnd: arrow },
      { id: 'e4', source: 'approval-1', target: 'auto-1', markerEnd: arrow },
      { id: 'e5', source: 'approval-2', target: 'auto-1', markerEnd: arrow },
      { id: 'e6', source: 'auto-1', target: 'auto-2', markerEnd: arrow },
      { id: 'e7', source: 'auto-2', target: 'end-1', markerEnd: arrow },
    ],
  },
  {
    name: 'Document Verification',
    description: 'KYC/compliance document review process',
    icon: '📄',
    nodes: [
      {
        id: 'start-1', type: 'workflowNode', position: { x: 300, y: 40 },
        data: { type: 'start', title: 'Document Submitted', metadata: [{ k: 'doc_type', v: 'kyc' }] },
      },
      {
        id: 'auto-1', type: 'workflowNode', position: { x: 300, y: 170 },
        data: { type: 'auto', title: 'Auto-Scan Document', actionId: 'generate_doc', actionParams: { template: 'scan_report', recipient: 'compliance' } },
      },
      {
        id: 'approval-1', type: 'workflowNode', position: { x: 300, y: 310 },
        data: { type: 'approval', title: 'Compliance Review', approverRole: 'HRBP', threshold: 0 },
      },
      {
        id: 'task-1', type: 'workflowNode', position: { x: 100, y: 450 },
        data: { type: 'task', title: 'Request Re-submission', description: 'Flag issues and request corrected docs', assignee: 'Compliance Officer', dueDate: '', customFields: [] },
      },
      {
        id: 'auto-2', type: 'workflowNode', position: { x: 500, y: 450 },
        data: { type: 'auto', title: 'Create HRIS Ticket', actionId: 'create_ticket', actionParams: { title: 'Document Verified', priority: 'low' } },
      },
      {
        id: 'end-1', type: 'workflowNode', position: { x: 300, y: 590 },
        data: { type: 'end', title: 'Verification Complete', showSummary: true },
      },
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'auto-1', markerEnd: arrow },
      { id: 'e2', source: 'auto-1', target: 'approval-1', markerEnd: arrow },
      { id: 'e3', source: 'approval-1', target: 'task-1', markerEnd: arrow },
      { id: 'e4', source: 'approval-1', target: 'auto-2', markerEnd: arrow },
      { id: 'e5', source: 'task-1', target: 'end-1', markerEnd: arrow },
      { id: 'e6', source: 'auto-2', target: 'end-1', markerEnd: arrow },
    ],
  },
  {
    name: 'Performance Review',
    description: 'Annual review cycle with multi-level sign-off',
    icon: '📊',
    nodes: [
      {
        id: 'start-1', type: 'workflowNode', position: { x: 300, y: 40 },
        data: { type: 'start', title: 'Review Cycle Begins', metadata: [{ k: 'cycle', v: 'annual' }] },
      },
      {
        id: 'task-1', type: 'workflowNode', position: { x: 300, y: 170 },
        data: { type: 'task', title: 'Self Assessment', description: 'Employee fills self-review form', assignee: 'Employee', dueDate: '', customFields: [{ k: 'form', v: 'self_review' }] },
      },
      {
        id: 'task-2', type: 'workflowNode', position: { x: 300, y: 310 },
        data: { type: 'task', title: 'Manager Evaluation', description: 'Manager scores competencies', assignee: 'Manager', dueDate: '', customFields: [{ k: 'form', v: 'mgr_review' }] },
      },
      {
        id: 'approval-1', type: 'workflowNode', position: { x: 100, y: 450 },
        data: { type: 'approval', title: 'Director Sign-off', approverRole: 'Director', threshold: 7 },
      },
      {
        id: 'auto-1', type: 'workflowNode', position: { x: 500, y: 450 },
        data: { type: 'auto', title: 'Notify Slack', actionId: 'notify_slack', actionParams: { channel: '#hr-reviews', message: 'Review completed for {{employee.name}}' } },
      },
      {
        id: 'auto-2', type: 'workflowNode', position: { x: 300, y: 590 },
        data: { type: 'auto', title: 'Schedule 1:1', actionId: 'schedule_meet', actionParams: { attendees: '{{manager}},{{employee}}', date: '{{next_week}}', agenda: 'Review debrief' } },
      },
      {
        id: 'end-1', type: 'workflowNode', position: { x: 300, y: 720 },
        data: { type: 'end', title: 'Review Cycle Complete', showSummary: true },
      },
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'task-1', markerEnd: arrow },
      { id: 'e2', source: 'task-1', target: 'task-2', markerEnd: arrow },
      { id: 'e3', source: 'task-2', target: 'approval-1', markerEnd: arrow },
      { id: 'e4', source: 'task-2', target: 'auto-1', markerEnd: arrow },
      { id: 'e5', source: 'approval-1', target: 'auto-2', markerEnd: arrow },
      { id: 'e6', source: 'auto-1', target: 'auto-2', markerEnd: arrow },
      { id: 'e7', source: 'auto-2', target: 'end-1', markerEnd: arrow },
    ],
  },
]
