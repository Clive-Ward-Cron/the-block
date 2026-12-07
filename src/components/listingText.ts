// Wording shared by the inventory card and the detail page, so the two always agree.
import type { ReserveStatus } from '../domain/bidding'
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
  if (vehicle.current_bid === null) return 'Starting bid'
  return status === 'ended' ? 'Final bid' : 'Current bid'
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
