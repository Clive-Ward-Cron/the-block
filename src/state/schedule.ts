import { vehicles } from '../data/vehicles'
import { isScheduleExpired, scheduleStartTimes } from '../domain/schedule'
import type { Vehicle } from '../domain/types'

const ANCHOR_KEY = 'the-block:anchor'

/** The saved "now" that the schedule is built from. Replaced once it is too old. */
function loadAnchor(now: number): number {
  const saved = Number(localStorage.getItem(ANCHOR_KEY))
  if (saved && !isScheduleExpired(saved, now)) return saved

  localStorage.setItem(ANCHOR_KEY, String(now))
  return now
}

/** Worked out once per page load. */
export const anchor = loadAnchor(Date.now())
const startTimes = scheduleStartTimes(vehicles, anchor)

export function getStartTime(vehicle: Vehicle): number {
  return startTimes.get(vehicle.id)!
}
