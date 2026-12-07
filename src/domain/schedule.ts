import type { AuctionStatus, Vehicle } from './types'

// All times are milliseconds since the epoch.
const HOUR = 60 * 60 * 1000

export const AUCTION_DURATION = 48 * HOUR
export const SCHEDULE_LIFETIME = 24 * HOUR

// The data has no time zone. Reading it as UTC gives every browser the same schedule.
function parseDataTime(value: string): number {
  return Date.parse(`${value}Z`)
}

/**
 * Moves the dataset's past auction times to be relative to `anchor`, the saved "now".
 * Returns each vehicle's start time, keyed by vehicle id.
 */
export function scheduleStartTimes(vehicles: Vehicle[], anchor: number): Map<string, number> {
  const times = vehicles.map((vehicle) => parseDataTime(vehicle.auction_start))
  const earliest = Math.min(...times)
  const latest = Math.max(...times)

  const startTimes = new Map<string, number>()
  for (const vehicle of vehicles) {
    // Position of this auction within the dataset's range, from 0 to 1.
    const position =
      latest === earliest ? 0 : (parseDataTime(vehicle.auction_start) - earliest) / (latest - earliest)

    // Vehicles with bids must already have started.
    const hasBids = vehicle.bid_count > 0
    const from = hasBids ? anchor - 72 * HOUR : anchor - 24 * HOUR
    const to = hasBids ? anchor : anchor + 144 * HOUR

    startTimes.set(vehicle.id, from + position * (to - from))
  }
  return startTimes
}

/**
 * True once the saved "now" is too old and the schedule, bids and purchases should reset.
 * A time in the future can only be a bad value, so it resets too.
 */
export function isScheduleExpired(anchor: number, now: number): boolean {
  return anchor > now || now - anchor >= SCHEDULE_LIFETIME
}

export function getEndTime(startsAt: number): number {
  return startsAt + AUCTION_DURATION
}

export type Urgency = 'final-hour' | 'final-day' | 'none'

/** How pressing a live auction is, from the time it has left. */
export function getUrgency(timeLeft: number): Urgency {
  if (timeLeft <= HOUR) return 'final-hour'
  if (timeLeft < 24 * HOUR) return 'final-day'
  return 'none'
}

/** A purchased vehicle is sold, whatever the time. */
export function getStatus(startsAt: number, now: number, isSold = false): AuctionStatus {
  if (isSold) return 'sold'
  if (now < startsAt) return 'upcoming'
  if (now < getEndTime(startsAt)) return 'live'
  return 'ended'
}
