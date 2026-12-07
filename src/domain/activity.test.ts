import { describe, expect, it } from 'vitest'
import { buildListing, noActivity, parseActivity, recordBid, recordPurchase } from './activity'
import { makeVehicle } from './testVehicle'

const vehicle = makeVehicle({ current_bid: 12000, bid_count: 2 })

describe('recordBid', () => {
  it('keeps the latest amount and counts each bid', () => {
    const once = recordBid(noActivity, vehicle.id, 12500)
    const twice = recordBid(once, vehicle.id, 13000)
    expect(twice.bids[vehicle.id]).toEqual({ amount: 13000, count: 2 })
  })

  it('does not change what it was given', () => {
    recordBid(noActivity, vehicle.id, 12500)
    expect(noActivity.bids).toEqual({})
  })
})

describe('parseActivity', () => {
  const activity = recordPurchase(recordBid(noActivity, 'a', 12500), 'b', 20000)
  const saved = (value: unknown, anchor = 1) => JSON.stringify({ anchor, activity: value })

  it('reads back what was saved', () => {
    expect(parseActivity(saved(activity), 1)).toEqual(activity)
  })

  it('drops activity from another schedule', () => {
    expect(parseActivity(saved(activity, 2), 1)).toEqual(noActivity)
  })

  it.each([
    null,
    '',
    'not json',
    '{"anchor":1',
    'null',
    '42',
    '[]',
    '{"anchor":1}',
    saved(null),
    saved({ bids: {} }),
    saved({ bids: [], purchases: {} }),
    saved({ bids: { a: null }, purchases: {} }),
    saved({ bids: { a: { amount: '12500', count: 1 } }, purchases: {} }),
    saved({ bids: { a: { amount: 12500 } }, purchases: {} }),
    saved({ bids: {}, purchases: { a: -1 } }),
  ])('gives no activity for %s', (text) => {
    expect(parseActivity(text, 1)).toEqual(noActivity)
  })
})

describe('buildListing', () => {
  it('marks a purchased vehicle sold, even after its end time, and leaves the bids alone', () => {
    const activity = recordPurchase(noActivity, vehicle.id, 20000)
    for (const now of [1, Number.MAX_SAFE_INTEGER]) {
      const listing = buildListing(vehicle, 0, now, activity)
      expect(listing).toMatchObject({ status: 'sold', purchasePrice: 20000 })
      expect(listing.vehicle).toBe(vehicle)
    }
  })

  it('leaves a vehicle without bids from the buyer as it is', () => {
    const listing = buildListing(vehicle, 0, 1, noActivity)
    expect(listing.vehicle).toBe(vehicle)
    expect(listing.isHighBidder).toBe(false)
    expect(listing.status).toBe('live')
  })

  it("adds the buyer's bids to the source record without changing it", () => {
    const activity = recordBid(recordBid(noActivity, vehicle.id, 12500), vehicle.id, 13000)
    const listing = buildListing(vehicle, 0, 1, activity)
    expect(listing.vehicle).toMatchObject({ current_bid: 13000, bid_count: 4 })
    expect(listing.isHighBidder).toBe(true)
    expect(vehicle).toMatchObject({ current_bid: 12000, bid_count: 2 })
  })
})
