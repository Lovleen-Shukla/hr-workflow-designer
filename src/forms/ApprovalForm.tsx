import type { ApprovalNodeData } from '@/types'
import { Field, TextInput, Select, FormSection } from './FormPrimitives'

interface Props {
  data: ApprovalNodeData
  onChange: (data: ApprovalNodeData) => void
}

const ROLE_OPTIONS: Array<{ value: ApprovalNodeData['approverRole']; label: string }> = [
  { value: 'Manager',  label: '👤 Manager' },
  { value: 'HRBP',    label: '🧑‍💼 HRBP' },
  { value: 'Director', label: '🏢 Director' },
  { value: 'VP',       label: '🎯 VP' },
  { value: 'C-Suite',  label: '⭐ C-Suite' },
]

export function ApprovalForm({ data, onChange }: Props) {
  const set = <K extends keyof ApprovalNodeData>(key: K, value: ApprovalNodeData[K]) =>
    onChange({ ...data, [key]: value })

  return (
    <>
      <Field label="Title" required>
        <TextInput
          value={data.title}
          onChange={(v) => set('title', v)}
          placeholder="e.g. Manager Sign-off"
        />
      </Field>

      <FormSection label="Approval Settings" />

      <Field label="Approver Role">
        <Select
          value={data.approverRole}
          onChange={(v) => set('approverRole', v)}
          options={ROLE_OPTIONS}
        />
      </Field>

      <Field label="Auto-Approve After (days)">
        <TextInput
          value={String(data.threshold)}
          onChange={(v) => set('threshold', Math.max(0, parseInt(v, 10) || 0))}
          type="number"
          min={0}
          placeholder="0 = disabled"
        />
      </Field>
    </>
  )
}
