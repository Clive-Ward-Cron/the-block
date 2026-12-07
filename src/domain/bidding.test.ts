import { describe, expect, it } from 'vitest'
import { canBuyNow, evaluateBid, getBuyerOutcome, getMinimumBid, getReserveStatus } from './bidding'
import { makeVehicle } from './testVehicle'

describe('getMinimumBid', () => {
  it('is the starting bid when there are no bids', () => {
    expect(getMinimumBid(makeVehicle({ starting_bid: 10000 }))).toBe(10000)
  })

  it('is the current bid plus $500 otherwise', () => {
    expect(getMinimumBid(makeVehicle({ current_bid: 12000, bid_count: 2 }))).toBe(12500)
  })
})

describe('getReserveStatus', () => {
  it('reports no reserve', () => {
    expect(getReserveStatus(makeVehicle())).toBe('none')
  })

  it('says there are no bids before the first one', () => {
    expect(getReserveStatus(makeVehicle({ reserve_price: 15000 }))).toBe('no-bids')
  })

  it('is not met with a lower bid', () => {
    expect(getReserveStatus(makeVehicle({ reserve_price: 15000, current_bid: 14999 }))).toBe('not-met')
  })

  it('is met at or above the reserve', () => {
    expect(getReserveStatus(makeVehicle({ reserve_price: 15000, current_bid: 15000 }))).toBe('met')
  })
})

describe('canBuyNow', () => {
  const vehicle = makeVehicle({ buy_now_price: 20000 })

  it('is offered on a live auction below the price', () => {
    expect(canBuyNow(vehicle, 'live')).toBe(true)
    expect(canBuyNow({ ...vehicle, current_bid: 19999 }, 'live')).toBe(true)
  })

  it('is not offered once bidding reaches the price', () => {
    expect(canBuyNow({ ...vehicle, current_bid: 20000 }, 'live')).toBe(false)
  })

  it('is not offered without a price', () => {
    expect(canBuyNow(makeVehicle(), 'live')).toBe(false)
  })

  it.each(['upcoming', 'ended', 'sold'] as const)('is not offered when %s', (status) => {
    expect(canBuyNow(vehicle, status)).toBe(false)
  })
})

describe('evaluateBid', () => {
  const vehicle = makeVehicle({ current_bid: 12000, bid_count: 2 })

  it.each(['upcoming', 'ended', 'sold'] as const)('rejects a bid when %s', (status) => {
    expect(evaluateBid(vehicle, 13000, status)).toEqual({ type: 'rejected', reason: 'not-live' })
  })

  it('rejects an amount below the minimum', () => {
    expect(evaluateBid(vehicle, 12499, 'live')).toEqual({ type: 'rejected', reason: 'below-minimum' })
  })

  it.each([12500.5, NaN, Infinity])('rejects %s as not whole dollars', (amount) => {
    expect(evaluateBid(vehicle, amount, 'live')).toEqual({ type: 'rejected', reason: 'not-whole-dollars' })
  })

  it('accepts any whole amount from the minimum up', () => {
    expect(evaluateBid(vehicle, 12500, 'live')).toEqual({ type: 'bid', amount: 12500 })
    expect(evaluateBid(vehicle, 12501, 'live')).toEqual({ type: 'bid', amount: 12501 })
  })

  it('turns a bid at or above the buy-now price into a purchase at that price', () => {
    const withBuyNow = { ...vehicle, buy_now_price: 20000 }
    expect(evaluateBid(withBuyNow, 19999, 'live')).toEqual({ type: 'bid', amount: 19999 })
    expect(evaluateBid(withBuyNow, 20000, 'live')).toEqual({ type: 'buy-now', price: 20000 })
    expect(evaluateBid(withBuyNow, 25000, 'live')).toEqual({ type: 'buy-now', price: 20000 })
  })

  it('allows buying when the buy-now price is under the minimum bid', () => {
    const nearBuyNow = { ...vehicle, buy_now_price: 12200 }
    expect(evaluateBid(nearBuyNow, 12200, 'live')).toEqual({ type: 'buy-now', price: 12200 })
    expect(evaluateBid(nearBuyNow, 12100, 'live')).toEqual({ type: 'rejected', reason: 'below-minimum' })
  })
})

describe('getBuyerOutcome', () => {
  const vehicle = makeVehicle({ reserve_price: 15000, current_bid: 15000, bid_count: 1 })

  it('is null when the buyer is not the high bidder', () => {
    expect(getBuyerOutcome(vehicle, false)).toBeNull()
  })

  it('is won when the reserve is met or there is none', () => {
    expect(getBuyerOutcome(vehicle, true)).toBe('won')
    expect(getBuyerOutcome({ ...vehicle, reserve_price: null }, true)).toBe('won')
  })

  it('reports an unmet reserve', () => {
    expect(getBuyerOutcome({ ...vehicle, current_bid: 14000 }, true)).toBe('reserve-not-met')
  })
})
