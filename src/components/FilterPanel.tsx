import { filterOptions, getTrimOptions, sliderBounds } from '../data/catalog'
import { formatMoney, formatOdometer } from '../domain/format'
import type { InventoryQuery } from '../domain/inventory'
import { MultiSelect } from './MultiSelect'
import { RangeSlider } from './RangeSlider'

const listFilters = [
  { key: 'status', label: 'Status' },
  { key: 'make', label: 'Make' },
  { key: 'trim', label: 'Trim' },
  { key: 'bodyStyle', label: 'Body style' },
  { key: 'fuelType', label: 'Fuel type' },
  { key: 'transmission', label: 'Transmission' },
  { key: 'drivetrain', label: 'Drivetrain' },
  { key: 'province', label: 'Province' },
  { key: 'titleStatus', label: 'Title' },
] as const

const sliders = [
  { key: 'price', label: 'Current or starting bid', step: 500, format: formatMoney },
  { key: 'year', label: 'Year', step: 1, format: String },
  { key: 'odometer', label: 'Odometer', step: 5000, format: formatOdometer },
  { key: 'condition', label: 'Condition grade (out of 5)', step: 0.1, format: (grade: number) => grade.toFixed(1) },
] as const

const checkboxes = [
  { key: 'buyNow', label: 'Buy now available' },
  { key: 'yourBids', label: 'Your bids' },
] as const

interface Props {
  query: InventoryQuery
  onChange: (changes: Record<string, string | string[]>) => void
}

/** The filter controls: two or three columns on small screens, one in the large-screen sidebar. */
export function FilterPanel({ query, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 items-start gap-3 md:grid-cols-3 lg:grid-cols-1">
      {listFilters.map(({ key, label }) => (
        <MultiSelect
          key={key}
          label={label}
          options={key === 'trim' ? getTrimOptions(query.make, query.trim) : filterOptions[key]}
          selected={query[key]}
          onChange={(selected) => onChange({ [key]: selected })}
        />
      ))}

      {sliders.map(({ key, label, step, format }) => (
        <div key={key} className="col-span-2 md:col-span-1">
          <RangeSlider
            label={label}
            bounds={sliderBounds[key]}
            step={step}
            format={format}
            value={query[key]}
            onChange={({ min, max }) =>
              onChange({ [`${key}Min`]: String(min ?? ''), [`${key}Max`]: String(max ?? '') })
            }
          />
        </div>
      ))}

      {checkboxes.map(({ key, label }) => (
        <label key={key} className="col-span-2 flex min-h-11 items-center gap-2 md:col-span-1">
          <input
            type="checkbox"
            checked={query[key]}
            onChange={(event) => onChange({ [key]: event.target.checked ? 'true' : '' })}
            className="size-4 accent-accent"
          />
          {label}
        </label>
      ))}
    </div>
  )
}
