import type { TaskNodeData } from '@/types'
import { Field, TextInput, TextArea, KVEditor, FormSection } from './FormPrimitives'

interface Props {
  data: TaskNodeData
  onChange: (data: TaskNodeData) => void
}

export function TaskForm({ data, onChange }: Props) {
  const set = <K extends keyof TaskNodeData>(key: K, value: TaskNodeData[K]) =>
    onChange({ ...data, [key]: value })

  return (
    <>
      <Field label="Title" required>
        <TextInput
          value={data.title}
          onChange={(v) => set('title', v)}
          placeholder="Task title"
        />
      </Field>

      <Field label="Description">
        <TextArea
          value={data.description}
          onChange={(v) => set('description', v)}
          placeholder="What needs to be done?"
        />
      </Field>

      <FormSection label="Assignment" />

      <Field label="Assignee">
        <TextInput
          value={data.assignee}
          onChange={(v) => set('assignee', v)}
          placeholder="e.g. HR Coordinator"
        />
      </Field>

      <Field label="Due Date">
        <TextInput
          value={data.dueDate}
          onChange={(v) => set('dueDate', v)}
          type="date"
        />
      </Field>

      <FormSection label="Custom Fields" />

      <Field label="Additional Fields">
        <KVEditor
          value={data.customFields}
          onChange={(v) => set('customFields', v)}
        />
      </Field>
    </>
  )
}
