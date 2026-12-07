import { useWindowVirtualizer, type VirtualItem } from '@tanstack/react-virtual'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Listing } from '../domain/inventory'
import { useColumnCount } from './useColumnCount'
import { VehicleCard } from './VehicleCard'

// Row heights measured so far, kept while the buyer is on a vehicle page. Without them the list is
// laid out from the estimate on the way back, and the buyer lands somewhere else in it.
let measuredRows: VirtualItem[] = []

/** The card grid. Only the rows on or near the screen are rendered, however many results there are. */
export function VehicleGrid({ listings, now }: { listings: Listing[]; now: number }) {
  const columns = useColumnCount()
  const container = useRef<HTMLDivElement>(null)

  // How far down the page the grid starts. It moves when content above it changes
  // (for example the filter panel opening), so it is measured after every render.
  // Setting the same value again does not re-render, so this cannot loop.
  const [top, setTop] = useState(0)
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    setTop(Math.round(container.current!.getBoundingClientRect().top + window.scrollY))
  })

  // The warning is about the React Compiler, which this project does not use.
  // oxlint-disable-next-line react/incompatible-library
  const virtualizer = useWindowVirtualizer({
    count: Math.ceil(listings.length / columns),
    // A first guess at a row's height; each row is measured once rendered.
    estimateSize: () => 660,
    // Remember measured heights by content, so filtering and sorting don't mix them up.
    getItemKey: (row) => `${columns}-${listings[row * columns].vehicle.id}`,
    overscan: 2,
    scrollMargin: top,
    useFlushSync: false,
    initialMeasurementsCache: measuredRows,
  })

  // Runs when the grid leaves the screen.
  useEffect(
    () => () => {
      measuredRows = virtualizer.takeSnapshot()
    },
    [virtualizer],
  )

  return (
    <div ref={container} role="list" className="relative" style={{ height: virtualizer.getTotalSize() }}>
      {virtualizer.getVirtualItems().map((row) => {
        const first = row.index * columns
        return (
          <div
            key={row.key}
            ref={virtualizer.measureElement}
            data-index={row.index}
            className="absolute top-0 left-0 grid w-full gap-4 pb-4"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              transform: `translateY(${row.start - top}px)`,
            }}
          >
            {listings.slice(first, first + columns).map((listing, column) => (
              // Position and total tell screen readers the list is longer than what is rendered.
              <div
                key={listing.vehicle.id}
                role="listitem"
                aria-posinset={first + column + 1}
                aria-setsize={listings.length}
              >
                <VehicleCard listing={listing} now={now} />
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}
