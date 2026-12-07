import type { AuctionStatus, Vehicle } from './types'

export const BID_INCREMENT = 500

export function getMinimumBid(vehicle: Vehicle): number {
  if (vehicle.current_bid === null) return vehicle.starting_bid
  return vehicle.current_bid + BID_INCREMENT
}

/** 'no-bids' means there is a reserve, but no bid to compare with it yet. */
export type ReserveStatus = 'none' | 'no-bids' | 'met' | 'not-met'

/** The reserve amount is never shown, only this status. */
export function getReserveStatus(vehicle: Vehicle): ReserveStatus {
  if (vehicle.reserve_price === null) return 'none'
  if (vehicle.current_bid === null) return 'no-bids'
  return vehicle.current_bid >= vehicle.reserve_price ? 'met' : 'not-met'
}

export function canBuyNow(vehicle: Vehicle, status: AuctionStatus): boolean {
  if (status !== 'live' || vehicle.buy_now_price === null) return false
  return vehicle.current_bid === null || vehicle.current_bid < vehicle.buy_now_price
}

export type BidResult =
  | { type: 'bid'; amount: number }
  | { type: 'buy-now'; price: number }
  | { type: 'rejected'; reason: 'not-live' | 'not-whole-dollars' | 'below-minimum' }

/**
 * Decides what submitting `amount` would do. Call it again on confirm with a fresh
 * status, because the auction may have ended in the meantime.
 */
export function evaluateBid(vehicle: Vehicle, amount: number, status: AuctionStatus): BidResult {
  if (status !== 'live') return { type: 'rejected', reason: 'not-live' }
  if (!Number.isInteger(amount)) return { type: 'rejected', reason: 'not-whole-dollars' }

  // Checked before the minimum: current bid + increment can be higher than the buy-now price.
  const { buy_now_price } = vehicle
  if (buy_now_price !== null && canBuyNow(vehicle, status) && amount >= buy_now_price) {
    return { type: 'buy-now', price: buy_now_price }
  }

  if (amount < getMinimumBid(vehicle)) return { type: 'rejected', reason: 'below-minimum' }
  return { type: 'bid', amount }
}

export type Outcome = 'won' | 'reserve-not-met'

/** The buyer's result on an ended auction, or null if they are not the high bidder. */
export function getBuyerOutcome(vehicle: Vehicle, buyerIsHighBidder: boolean): Outcome | null {
  if (!buyerIsHighBidder) return null
  return getReserveStatus(vehicle) === 'not-met' ? 'reserve-not-met' : 'won'
}
