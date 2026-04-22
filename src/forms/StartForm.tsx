import type { StartNodeData } from '@/types'
import { Field, TextInput, KVEditor, FormSection } from './FormPrimitives'

interface Props {
  data: StartNodeData
  onChange: (data: StartNodeData) => void
}

export function StartForm({ data, onChange }: Props) {
  const set = <K extends keyof StartNodeData>(key: K, value: StartNodeData[K]) =>
    onChange({ ...data, [key]: value })

  return (
    <>
      <Field label="Workflow Title" required>
        <TextInput
          value={data.title}
          onChange={(v) => set('title', v)}
          placeholder="e.g. Employee Onboarding"
        />
      </Field>

      <FormSection label="Metadata" />

      <Field label="Key-Value Pairs">
        <KVEditor
          value={data.metadata}
          onChange={(v) => set('metadata', v)}
        />
      </Field>
    </>
  )
}
