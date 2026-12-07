import { useState } from 'react'
import type { BuyerActivity } from '../domain/activity'
import { queryListings, type InventoryQuery, type Listing } from '../domain/inventory'

/**
 * The listings that match the query, holding which ones and their order still while time passes.
 * Otherwise an auction ending would move cards under the buyer's pointer and lose keyboard focus.
 * They are worked out again when the search, filters, sort or the buyer's activity change, and
 * when the page is opened again. What each card shows stays current.
 */
export function useStableResults(listings: Listing[], query: InventoryQuery, activity: BuyerActivity): Listing[] {
  const queryKey = JSON.stringify(query)

  function arrange() {
    const ids = queryListings(listings, query).map(({ vehicle }) => vehicle.id)
    return { queryKey, activity, ids }
  }

  const [arranged, setArranged] = useState(arrange)
  let { ids } = arranged
  if (arranged.queryKey !== queryKey || arranged.activity !== activity) {
    // Setting state while rendering is React's way to reset it when an input changes.
    const next = arrange()
    setArranged(next)
    ids = next.ids
  }

  const byId = new Map(listings.map((listing) => [listing.vehicle.id, listing]))
  return ids.map((id) => byId.get(id)!)
}
