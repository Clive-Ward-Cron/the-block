import { describe, expect, it } from 'vitest'
import data from '../../data/vehicles.json'
import {
  AUCTION_DURATION,
  SCHEDULE_LIFETIME,
  getStatus,
  getUrgency,
  isScheduleExpired,
  scheduleStartTimes,
} from './schedule'
import { makeVehicle } from './testVehicle'
import type { Vehicle } from './types'

const HOUR = 60 * 60 * 1000
const NOW = Date.parse('2026-12-07T12:00:00Z')

describe('scheduleStartTimes', () => {
  const dates = { first: '2026-04-01T00:00:00', middle: '2026-04-02T00:00:00', last: '2026-04-03T00:00:00' }

  function startOffsets(bidCount: number) {
    const vehicles = Object.entries(dates).map(([id, auction_start]) =>
      makeVehicle({ id, auction_start, bid_count: bidCount }),
    )
    const startTimes = scheduleStartTimes(vehicles, NOW)
    return Object.keys(dates).map((id) => (startTimes.get(id)! - NOW) / HOUR)
  }

  it('spreads vehicles with bids from 72h ago to now', () => {
    expect(startOffsets(3)).toEqual([-72, -36, 0])
  })

  it('spreads vehicles without bids from 24h ago to 144h ahead', () => {
    expect(startOffsets(0)).toEqual([-24, 60, 144])
  })

  it('handles a single start time', () => {
    const startTimes = scheduleStartTimes([makeVehicle()], NOW)
    expect(startTimes.get('test-id')).toBe(NOW - 24 * HOUR)
  })

  it('gives the expected mix for the real dataset', () => {
    const vehicles = data as Vehicle[]
    const startTimes = scheduleStartTimes(vehicles, NOW)
    const counts = { upcoming: 0, live: 0, ended: 0, sold: 0 }
    let upcomingWithBids = 0
    for (const vehicle of vehicles) {
      const status = getStatus(startTimes.get(vehicle.id)!, NOW)
      counts[status]++
      if (status === 'upcoming' && vehicle.bid_count > 0) upcomingWithBids++
    }
    expect(counts).toEqual({ live: 75, ended: 25, upcoming: 100, sold: 0 })
    expect(upcomingWithBids).toBe(0)
  })
})

describe('getStatus', () => {
  it('is upcoming before the start', () => {
    expect(getStatus(NOW, NOW - 1)).toBe('upcoming')
  })

  it('is live from the start until just before the end', () => {
    expect(getStatus(NOW, NOW)).toBe('live')
    expect(getStatus(NOW, NOW + AUCTION_DURATION - 1)).toBe('live')
  })

  it('is ended from the end time', () => {
    expect(getStatus(NOW, NOW + AUCTION_DURATION)).toBe('ended')
  })

  it('stays sold after a purchase, even once the end time passes', () => {
    expect(getStatus(NOW, NOW, true)).toBe('sold')
    expect(getStatus(NOW, NOW + AUCTION_DURATION, true)).toBe('sold')
  })
})

describe('getUrgency', () => {
  it('is the final hour with an hour or less left', () => {
    expect(getUrgency(1)).toBe('final-hour')
    expect(getUrgency(HOUR)).toBe('final-hour')
  })

  it('is the final day from over an hour to under 24 hours', () => {
    expect(getUrgency(HOUR + 1)).toBe('final-day')
    expect(getUrgency(24 * HOUR - 1)).toBe('final-day')
  })

  it('is not urgent with 24 hours or more left', () => {
    expect(getUrgency(24 * HOUR)).toBe('none')
  })
})

describe('isScheduleExpired', () => {
  it('expires after 24 hours', () => {
    expect(isScheduleExpired(NOW, NOW + SCHEDULE_LIFETIME - 1)).toBe(false)
    expect(isScheduleExpired(NOW, NOW + SCHEDULE_LIFETIME)).toBe(true)
  })

  it('rejects a saved time in the future', () => {
    expect(isScheduleExpired(NOW + 1, NOW)).toBe(true)
  })
})
