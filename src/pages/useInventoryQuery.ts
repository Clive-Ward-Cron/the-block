import { useSearchParams } from 'react-router'
import { filterOptions } from '../data/catalog'
import type { InventoryQuery, Range, Sort } from '../domain/inventory'

export const sortOptions: { value: Sort; label: string }[] = [
  { value: 'ending', label: 'Ending soonest' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
  { value: 'year', label: 'Year: newest first' },
  { value: 'odometer', label: 'Odometer: lowest first' },
  { value: 'condition', label: 'Condition: best first' },
]

/** Search, filters and sort are kept in the URL, so Back and refresh keep them. */
export function useInventoryQuery() {
  const [params, setParams] = useSearchParams()

  // Repeated keys, e.g. make=Ford&make=Kia. Unknown values (a hand-edited URL) are ignored.
  function readList(key: keyof typeof filterOptions): string[] {
    return params.getAll(key).filter((value) => filterOptions[key].some((option) => option.value === value))
  }

  // Stored as two keys, e.g. yearMin and yearMax. Anything but a number is ignored.
  function readRange(key: 'year' | 'odometer' | 'price' | 'condition'): Range {
    const read = (value: string | null) => (value && /^\d+(\.\d+)?$/.test(value) ? Number(value) : null)
    return { min: read(params.get(`${key}Min`)), max: read(params.get(`${key}Max`)) }
  }

  const query: InventoryQuery = {
    search: params.get('search') ?? '',
    status: readList('status'),
    make: readList('make'),
    trim: readList('trim'),
    bodyStyle: readList('bodyStyle'),
    province: readList('province'),
    titleStatus: readList('titleStatus'),
    fuelType: readList('fuelType'),
    transmission: readList('transmission'),
    drivetrain: readList('drivetrain'),
    year: readRange('year'),
    odometer: readRange('odometer'),
    price: readRange('price'),
    condition: readRange('condition'),
    buyNow: params.get('buyNow') === 'true',
    yourBids: params.get('yourBids') === 'true',
    sort: sortOptions.find((option) => option.value === params.get('sort'))?.value ?? 'ending',
  }

  /** Sets one or more URL keys at once. An empty string or list removes the key. */
  function updateParams(changes: Record<string, string | string[]>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(changes)) {
          next.delete(key)
          for (const item of [value].flat()) {
            if (item) next.append(key, item)
          }
        }
        return next
      },
      // Replace, so typing a search doesn't add a history entry per letter.
      { replace: true },
    )
  }

  /** Removes search and filters but keeps the chosen sort. */
  function clearFilters() {
    setParams(query.sort === 'ending' ? {} : { sort: query.sort }, { replace: true })
  }

  return { query, updateParams, clearFilters }
}
