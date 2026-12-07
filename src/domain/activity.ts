// What the buyer has done, and how it changes a listing. The source data is never changed.
import type { Listing } from './inventory'
import { getStatus } from './schedule'
import type { Vehicle } from './types'

export interface BuyerBids {
  /** The buyer's latest bid. No rivals are simulated, so it is always the high bid. */
  amount: number
  /** How many bids the buyer has placed on this vehicle. */
  count: number
}

/** Keyed by vehicle id. */
export interface BuyerActivity {
  bids: Record<string, BuyerBids>
  /** The price of each vehicle bought with buy-now. */
  purchases: Record<string, number>
}

export const noActivity: BuyerActivity = { bids: {}, purchases: {} }

export function recordBid(activity: BuyerActivity, vehicleId: string, amount: number): BuyerActivity {
  const count = (activity.bids[vehicleId]?.count ?? 0) + 1
  return { ...activity, bids: { ...activity.bids, [vehicleId]: { amount, count } } }
}

export function recordPurchase(activity: BuyerActivity, vehicleId: string, price: number): BuyerActivity {
  return { ...activity, purchases: { ...activity.purchases, [vehicleId]: price } }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPositiveInteger(value: unknown): boolean {
  return Number.isInteger(value) && (value as number) > 0
}

function isBuyerBids(value: unknown): boolean {
  return isObject(value) && isPositiveInteger(value.amount) && isPositiveInteger(value.count)
}

function isBuyerActivity(value: unknown): value is BuyerActivity {
  return (
    isObject(value) &&
    isObject(value.bids) &&
    Object.values(value.bids).every(isBuyerBids) &&
    isObject(value.purchases) &&
    Object.values(value.purchases).every(isPositiveInteger)
  )
}

/**
 * Reads saved activity. Nothing saved, unreadable or wrongly shaped data, and activity from
 * another schedule all give no activity.
 */
export function parseActivity(text: string | null, anchor: number): BuyerActivity {
  let saved: unknown
  try {
    saved = JSON.parse(text ?? 'null')
  } catch {
    return noActivity
  }
  if (!isObject(saved) || saved.anchor !== anchor) return noActivity
  return isBuyerActivity(saved.activity) ? saved.activity : noActivity
}

/** The vehicle as it stands now: the source record plus what the buyer has done. */
export function buildListing(vehicle: Vehicle, startsAt: number, now: number, activity: BuyerActivity): Listing {
  const bids = activity.bids[vehicle.id]
  const purchasePrice = activity.purchases[vehicle.id]
  return {
    vehicle: bids
      ? { ...vehicle, current_bid: bids.amount, bid_count: vehicle.bid_count + bids.count }
      : vehicle,
    startsAt,
    status: getStatus(startsAt, now, purchasePrice !== undefined),
    isHighBidder: bids !== undefined,
    purchasePrice,
  }
}
