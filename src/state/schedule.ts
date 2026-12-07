import { vehicles } from '../data/vehicles'
import type { Listing } from '../domain/inventory'
import { getStatus, isScheduleExpired, scheduleStartTimes } from '../domain/schedule'
import type { Vehicle } from '../domain/types'

const ANCHOR_KEY = 'the-block:anchor'

/** The saved "now" that the schedule is built from. Replaced once it is too old. */
function loadAnchor(now: number): number {
  const saved = Number(localStorage.getItem(ANCHOR_KEY))
  if (saved && !isScheduleExpired(saved, now)) return saved

  localStorage.setItem(ANCHOR_KEY, String(now))
  return now
}

/** Each vehicle's start time, keyed by vehicle id. Worked out once per page load. */
const startTimes = scheduleStartTimes(vehicles, loadAnchor(Date.now()))

export function getListing(vehicle: Vehicle, now: number): Listing {
  const startsAt = startTimes.get(vehicle.id)!
  return { vehicle, startsAt, status: getStatus(startsAt, now) }
}
