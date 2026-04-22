import type { EndNodeData } from '@/types'
import { Field, TextInput, Toggle, FormSection } from './FormPrimitives'

interface Props {
  data: EndNodeData
  onChange: (data: EndNodeData) => void
}

export function EndForm({ data, onChange }: Props) {
  const set = <K extends keyof EndNodeData>(key: K, value: EndNodeData[K]) =>
    onChange({ ...data, [key]: value })

  return (
    <>
      <Field label="End Message">
        <TextInput
          value={data.title}
          onChange={(v) => set('title', v)}
          placeholder="e.g. Onboarding Complete"
        />
      </Field>

      <FormSection label="Options" />

      <Field label="">
        <Toggle
          value={data.showSummary}
          onChange={(v) => set('showSummary', v)}
          label="Generate execution summary report"
        />
      </Field>
    </>
  )
}
