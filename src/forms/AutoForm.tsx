import type { AutoNodeData } from '@/types'
import { useAutomations } from '@/hooks/useAutomations'
import { Field, TextInput, FormSection } from './FormPrimitives'
import styles from './AutoForm.module.css'

interface Props {
  data: AutoNodeData
  onChange: (data: AutoNodeData) => void
}

export function AutoForm({ data, onChange }: Props) {
  const { automations, loading } = useAutomations()

  const set = <K extends keyof AutoNodeData>(key: K, value: AutoNodeData[K]) =>
    onChange({ ...data, [key]: value })

  const selectedAction = automations.find((a) => a.id === data.actionId)

  const handleActionChange = (actionId: string) => {
    onChange({ ...data, actionId, actionParams: {} })
  }

  const handleParamChange = (param: string, value: string) => {
    set('actionParams', { ...data.actionParams, [param]: value })
  }

  return (
    <>
      <Field label="Title">
        <TextInput
          value={data.title}
          onChange={(v) => set('title', v)}
          placeholder="Automation step name"
        />
      </Field>

      <FormSection label="Action" />

      <Field label="Select Action">
        <select
          className={styles.select}
          value={data.actionId}
          onChange={(e) => handleActionChange(e.target.value)}
          disabled={loading}
        >
          <option value="">{loading ? 'Loading actions…' : '— Choose an action —'}</option>
          {automations.map((a) => (
            <option key={a.id} value={a.id}>{a.label}</option>
          ))}
        </select>
      </Field>

      {selectedAction && selectedAction.params.length > 0 && (
        <>
          <FormSection label="Parameters" />
          <div className={styles.paramsGrid}>
            {selectedAction.params.map((param) => (
              <Field key={param} label={param}>
                <TextInput
                  value={data.actionParams[param] ?? ''}
                  onChange={(v) => handleParamChange(param, v)}
                  placeholder={`Enter ${param}`}
                />
              </Field>
            ))}
          </div>
        </>
      )}

      {data.actionId && !selectedAction && !loading && (
        <div className={styles.warning}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Unknown action "{data.actionId}"
        </div>
      )}
    </>
  )
}
