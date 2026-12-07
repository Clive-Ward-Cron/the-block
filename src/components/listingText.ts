// Wording shared by the inventory card and the detail page, so the two always agree.
import { getBuyerOutcome, type ReserveStatus } from '../domain/bidding'
import { formatDuration } from '../domain/format'
import type { Listing } from '../domain/inventory'
import { getEndTime } from '../domain/schedule'
import type { Vehicle } from '../domain/types'

export const reserveLabels: Record<ReserveStatus, string> = {
  none: 'No reserve',
  met: 'Reserve met',
  'not-met': 'Reserve not met',
}

export function getVehicleName({ year, make, model }: Vehicle): string {
  return `${year} ${make} ${model}`
}

export function getPriceLabel({ vehicle, status }: Listing): string {
  if (status === 'sold') return 'Purchase price'
  if (vehicle.current_bid === null) return 'Starting bid'
  return status === 'ended' ? 'Final bid' : 'Current bid'
}

/** Where the buyer stands on this vehicle, or null if they are not involved. */
export function getBuyerStanding({ vehicle, status, isHighBidder = false }: Listing): string | null {
  if (status === 'live') return isHighBidder ? 'You are the high bidder' : null
  if (status === 'sold') return 'Sold to you'
  if (status !== 'ended') return null
  const outcome = getBuyerOutcome(vehicle, isHighBidder)
  if (outcome === null) return null
  return outcome === 'won' ? 'You won' : 'Reserve not met'
}

export function getBidCountText(count: number): string {
  if (count === 0) return 'No bids'
  return `${count} ${count === 1 ? 'bid' : 'bids'}`
}

export function getTimeText({ startsAt, status }: Listing, now: number): string {
  if (status === 'upcoming') return `Starts in ${formatDuration(startsAt - now)}`
  if (status === 'live') return `Ends in ${formatDuration(getEndTime(startsAt) - now)}`
  return status === 'sold' ? 'Bidding closed' : 'Auction ended'
}
