// The one store for what the buyer has done, saved in localStorage.
import { useSyncExternalStore } from 'react'
import { vehicles } from '../data/vehicles'
import { buildListing, parseActivity, recordBid, recordPurchase, type BuyerActivity } from '../domain/activity'
import { canBuyNow, evaluateBid, type BidResult } from '../domain/bidding'
import type { Listing } from '../domain/inventory'
import type { Vehicle } from '../domain/types'
import { anchor, getStartTime } from './schedule'

const ACTIVITY_KEY = 'the-block:activity'

/** Activity is saved with the schedule it belongs to, so a schedule reset also clears it. */
function load(): BuyerActivity {
  return parseActivity(localStorage.getItem(ACTIVITY_KEY), anchor)
}

let activity = load()
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

function save(next: BuyerActivity) {
  activity = next
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify({ anchor, activity }))
  notify()
}

// Another tab saved something. Without this, this tab could overwrite it with older data.
window.addEventListener('storage', (event) => {
  if (event.key !== ACTIVITY_KEY) return
  activity = load()
  notify()
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Re-renders the component when the buyer's activity changes. */
export function useActivity(): BuyerActivity {
  return useSyncExternalStore(subscribe, () => activity)
}

export function getListing(vehicle: Vehicle, now: number, current: BuyerActivity): Listing {
  return buildListing(vehicle, getStartTime(vehicle), now, current)
}

/** The listing as it is at this moment, for checking an action the buyer has just confirmed. */
function getCurrentListing(vehicleId: string): Listing {
  const source = vehicles.find((vehicle) => vehicle.id === vehicleId)!
  return getListing(source, Date.now(), activity)
}

/**
 * Places a confirmed bid. It is checked again here, against the time and bids as they are now,
 * because either may have changed since the buyer was asked to confirm.
 */
export function placeBid(vehicleId: string, amount: number): BidResult {
  const { vehicle, status } = getCurrentListing(vehicleId)
  const result = evaluateBid(vehicle, amount, status)
  if (result.type === 'bid') save(recordBid(activity, vehicleId, result.amount))
  return result
}

/** Completes a confirmed buy-now. Returns false, and buys nothing, if it is no longer offered. */
export function buyNow(vehicleId: string): boolean {
  const { vehicle, status } = getCurrentListing(vehicleId)
  if (!canBuyNow(vehicle, status)) return false
  // canBuyNow is only true when there is a price.
  save(recordPurchase(activity, vehicleId, vehicle.buy_now_price!))
  return true
}
