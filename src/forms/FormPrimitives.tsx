import type { ChangeEvent } from 'react'
import type { KVPair } from '@/types'
import styles from './FormPrimitives.module.css'

// ── Section header ────────────────────────────────────────────────────────────

export function FormSection({ label }: { label: string }) {
  return <div className={styles.formSection}>{label}</div>
}

// ── Field wrapper ─────────────────────────────────────────────────────────────

interface FieldProps {
  label: string
  required?: boolean
  children: React.ReactNode
}

export function Field({ label, required, children }: FieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}
        {required && <span className={styles.required}> *</span>}
      </label>
      {children}
    </div>
  )
}

// ── Text input ────────────────────────────────────────────────────────────────

interface TextInputProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: 'text' | 'date' | 'number'
  min?: number
  readOnly?: boolean
}

export function TextInput({ value, onChange, placeholder, type = 'text', min, readOnly }: TextInputProps) {
  return (
    <input
      className={styles.input}
      type={type}
      value={value}
      placeholder={placeholder}
      readOnly={readOnly}
      min={min}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
    />
  )
}

// ── Textarea ──────────────────────────────────────────────────────────────────

interface TextAreaProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}

export function TextArea({ value, onChange, placeholder }: TextAreaProps) {
  return (
    <textarea
      className={styles.textarea}
      value={value}
      placeholder={placeholder}
      onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
    />
  )
}

// ── Select ────────────────────────────────────────────────────────────────────

interface SelectProps<T extends string> {
  value: T
  onChange: (v: T) => void
  options: Array<{ value: T; label: string }>
}

export function Select<T extends string>({ value, onChange, options }: SelectProps<T>) {
  return (
    <select
      className={styles.select}
      value={value}
      onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange(e.target.value as T)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

// ── Toggle ────────────────────────────────────────────────────────────────────

interface ToggleProps {
  value: boolean
  onChange: (v: boolean) => void
  label: string
}

export function Toggle({ value, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      className={styles.toggleRow}
      onClick={() => onChange(!value)}
    >
      <div className={`${styles.track} ${value ? styles.trackOn : ''}`}>
        <div className={styles.thumb} />
      </div>
      <span className={styles.toggleLabel}>{label}</span>
    </button>
  )
}

// ── Key-Value editor ──────────────────────────────────────────────────────────

interface KVEditorProps {
  value: KVPair[]
  onChange: (v: KVPair[]) => void
}

export function KVEditor({ value, onChange }: KVEditorProps) {
  const add    = () => onChange([...value, { k: '', v: '' }])
  const remove = (i: number) => onChange(value.filter((_, j) => j !== i))
  const update = (i: number, field: 'k' | 'v', val: string) => {
    const copy = [...value]
    copy[i] = { ...copy[i], [field]: val }
    onChange(copy)
  }

  return (
    <div>
      {value.map((kv, i) => (
        <div key={i} className={styles.kvRow}>
          <input
            className={styles.input}
            placeholder="Key"
            value={kv.k}
            onChange={(e) => update(i, 'k', e.target.value)}
          />
          <input
            className={styles.input}
            placeholder="Value"
            value={kv.v}
            onChange={(e) => update(i, 'v', e.target.value)}
          />
          <button className={styles.kvRemove} onClick={() => remove(i)} title="Remove">×</button>
        </div>
      ))}
      <button className={styles.kvAdd} onClick={add}>+ Add field</button>
    </div>
  )
}
