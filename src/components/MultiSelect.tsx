import { useId, useRef, useState, type KeyboardEvent } from 'react'
import type { Option } from '../data/catalog'

interface Props {
  label: string
  options: Option[]
  selected: string[]
  onChange: (selected: string[]) => void
}

/** A button that opens a list of checkboxes below it, pushing the rest of the filters down. */
export function MultiSelect({ label, options, selected, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open) return
    setOpen(false)
    button.current?.focus()
  }

  function toggle(value: string) {
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value])
  }

  let summary = 'All'
  if (selected.length === 1) summary = options.find((option) => option.value === selected[0])?.label ?? summary
  if (selected.length > 1) summary = `${selected.length} selected`

  return (
    <div onKeyDown={closeOnEscape} className="min-w-0 text-sm">
      <span id={`${id}-label`} className="mb-1 block text-slate-600">
        {label}
      </span>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={`${id}-options`}
        aria-labelledby={`${id}-label ${id}-summary`}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-md border border-slate-300 bg-white px-3 text-left text-base"
      >
        <span id={`${id}-summary`} className="truncate">
          {summary}
        </span>
        <span aria-hidden="true" className="text-xs">
          ▼
        </span>
      </button>

      {open && (
        <div
          id={`${id}-options`}
          role="group"
          aria-labelledby={`${id}-label`}
          className="mt-1 max-h-60 overflow-y-auto rounded-md border border-slate-300 bg-white py-1"
        >
          {options.map((option) => (
            <label
              key={option.value}
              // wrap-anywhere: a long name breaks rather than being cut off in a narrow column.
              className="flex min-h-11 items-center gap-2 px-2 text-base wrap-anywhere hover:bg-slate-100"
            >
              <input
                type="checkbox"
                checked={selected.includes(option.value)}
                onChange={() => toggle(option.value)}
                className="size-4 shrink-0 accent-accent"
              />
              {option.label}
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
