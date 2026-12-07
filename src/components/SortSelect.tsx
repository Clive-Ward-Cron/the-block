interface Props {
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

export function SortSelect({ value, options, onChange }: Props) {
  return (
    <label className="flex shrink-0 items-center gap-2 text-sm">
      {/* The label is hidden on phones to save room. */}
      <span className="sr-only text-slate-600 sm:not-sr-only">Sort by</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 max-w-[calc(100vw-9rem)] rounded-md border border-slate-300 bg-white px-2 text-base lg:h-11"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
