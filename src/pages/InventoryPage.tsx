import { useState } from 'react'
import { FilterPanel } from '../components/FilterPanel'
import { SortSelect } from '../components/SortSelect'
import { useNow } from '../components/useNow'
import { VehicleGrid } from '../components/VehicleGrid'
import { vehicles } from '../data/vehicles'
import { countActiveFilters } from '../domain/inventory'
import { getListing, useActivity } from '../state/store'
import { sortOptions, useInventoryQuery } from './useInventoryQuery'
import { useStableResults } from './useStableResults'

export function InventoryPage() {
  const now = useNow()
  const activity = useActivity()
  const { query, updateParams, clearFilters } = useInventoryQuery()
  // Only matters on small screens; filters are always visible on larger ones.
  const [filtersOpen, setFiltersOpen] = useState(false)

  const listings = vehicles.map((vehicle) => getListing(vehicle, now, activity))
  const results = useStableResults(listings, query, activity)

  const activeFilterCount = countActiveFilters(query)
  const canClear = activeFilterCount > 0 || query.search !== ''

  return (
    // On large screens the left margin leaves room for the filter sidebar.
    <div className="lg:ml-78 lg:min-h-screen">
      <h1 className="sr-only">Vehicle inventory</h1>

      {/* Stays at the top while scrolling: search and sort, plus the filters on any screen size. */}
      {/* lg:pt-9 matches the space the first filter's label takes, so the search lines up with its box. */}
      <div className="sticky top-0 z-20 -mx-4 bg-slate-50 px-4 py-3 lg:mx-0 lg:px-0 lg:pt-9">
        {/* Phones: search on its own row, then the filter button and sort.
            Wider: search and sort share a row, and the filter button (until lg) goes below. */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <label className="w-full min-w-0 sm:w-auto sm:flex-1">
            <span className="sr-only">Search vehicles</span>
            <input
              type="search"
              value={query.search}
              onChange={(event) => updateParams({ search: event.target.value })}
              placeholder="Year, make, model, trim, VIN or lot"
              className="h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base lg:h-11"
            />
          </label>
          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            aria-expanded={filtersOpen}
            aria-controls="filters"
            className="h-12 flex-1 rounded-md border border-slate-300 bg-white px-1 leading-tight font-medium sm:order-last sm:basis-full lg:hidden"
          >
            {filtersOpen ? 'Hide filters' : 'Show filters'}
            {activeFilterCount > 0 && ` (${activeFilterCount})`}
          </button>
          <SortSelect value={query.sort} options={sortOptions} onChange={(sort) => updateParams({ sort })} />
        </div>

        {/* Small screens: drops down under the button and scrolls on its own.
            Large screens: a sidebar to the left, which sticks along with the search. */}
        <aside
          id="filters"
          aria-label="Filters"
          className={`${filtersOpen ? 'block' : 'hidden'} mt-3 max-h-[calc(100dvh-9.5rem)] overflow-y-auto overscroll-contain px-1 pb-2 lg:absolute lg:top-0 lg:right-full lg:mt-0 lg:mr-5 lg:block lg:h-dvh lg:max-h-none lg:w-72 lg:overscroll-auto lg:py-3`}
        >
          <FilterPanel query={query} onChange={updateParams} />
        </aside>
      </div>

      <div className="mb-4 flex min-h-11 items-center gap-4">
        <p role="status" className="text-sm text-slate-600">
          {results.length} {results.length === 1 ? 'vehicle' : 'vehicles'}
        </p>
        {canClear && (
          <button type="button" onClick={clearFilters} className="h-11 text-sm font-medium text-accent underline">
            Clear filters
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <p className="font-semibold">No vehicles match</p>
          <p className="mt-1 text-sm text-slate-600">Try a shorter search or fewer filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 h-11 rounded-md bg-accent px-5 font-medium text-white"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <VehicleGrid listings={results} now={now} />
      )}
    </div>
  )
}
