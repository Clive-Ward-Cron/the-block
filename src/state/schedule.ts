import { vehicles } from '../data/vehicles'
import { isScheduleExpired, scheduleStartTimes } from '../domain/schedule'

const ANCHOR_KEY = 'the-block:anchor'

/** The saved "now" that the schedule is built from. Replaced once it is too old. */
function loadAnchor(now: number): number {
  const saved = Number(localStorage.getItem(ANCHOR_KEY))
  if (saved && !isScheduleExpired(saved, now)) return saved

  localStorage.setItem(ANCHOR_KEY, String(now))
  return now
}

/** Each vehicle's start time, keyed by vehicle id. Worked out once per page load. */
export const startTimes = scheduleStartTimes(vehicles, loadAnchor(Date.now()))
