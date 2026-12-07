import { useEffect, useState } from 'react'
import type { Range } from '../domain/inventory'

interface Props {
  label: string
  /** The two ends of the slider. */
  bounds: { min: number; max: number }
  step: number
  value: Range
  format: (value: number) => string
  /** An end left at the edge of the slider is reported as null: no limit. */
  onChange: (range: Range) => void
}

/** One track with two handles, made from two native range inputs stacked together. */
export function RangeSlider({ label, bounds, step, value, format, onChange }: Props) {
  // Where the handles are while being moved. Null means "show the saved value".
  const [draft, setDraft] = useState<[number, number] | null>(null)

  const clamp = (number: number) => Math.min(Math.max(number, bounds.min), bounds.max)
  const [low, high] = draft ?? [clamp(value.min ?? bounds.min), clamp(value.max ?? bounds.max)]

  // Save once the handle pauses. Saving every step updates the URL too often for some browsers.
  useEffect(() => {
    if (!draft) return
    const timer = setTimeout(() => {
      const [min, max] = draft
      onChange({ min: min === bounds.min ? null : min, max: max === bounds.max ? null : max })
      setDraft(null)
    }, 200)
    return () => clearTimeout(timer)
  }, [draft, bounds.min, bounds.max, onChange])

  const percent = (number: number) => ((number - bounds.min) / (bounds.max - bounds.min)) * 100
  const isAny = low === bounds.min && high === bounds.max

  const handles = [
    // When both handles are at the top end, the lower one must be on top to be dragged back.
    { name: 'minimum', current: low, onTop: percent(low) > 50, move: (n: number) => setDraft([Math.min(n, high), high]) },
    { name: 'maximum', current: high, onTop: false, move: (n: number) => setDraft([low, Math.max(n, low)]) },
  ]

  return (
    <fieldset className="min-w-0 text-sm">
      <legend className="text-slate-600">{label}</legend>
      <p className="font-medium tabular-nums">{isAny ? 'Any' : `${format(low)} to ${format(high)}`}</p>
      <div className="relative h-11">
        {/* Inset by half a handle, so the filled part lines up with the handle centres. */}
        <div className="absolute inset-x-3 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-slate-300">
          <div
            className="absolute h-full bg-accent"
            style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
          />
        </div>
        {handles.map(({ name, current, onTop, move }) => (
          <input
            key={name}
            type="range"
            min={bounds.min}
            max={bounds.max}
            step={step}
            value={current}
            onChange={(event) => move(Number(event.target.value))}
            aria-label={`${label}: ${name}`}
            aria-valuetext={format(current)}
            className={`range-handle ${onTop ? 'z-10' : ''}`}
          />
        ))}
      </div>
    </fieldset>
  )
}
