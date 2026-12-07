import { describe, expect, it } from 'vitest'
import { countActiveFilters, matchesSearch, queryListings, type InventoryQuery, type Listing } from './inventory'
import { makeVehicle } from './testVehicle'
import type { AuctionStatus, Vehicle } from './types'

const open = { min: null, max: null }

const everything: InventoryQuery = {
  search: '',
  status: [],
  make: [],
  trim: [],
  bodyStyle: [],
  province: [],
  titleStatus: [],
  fuelType: [],
  transmission: [],
  drivetrain: [],
  year: open,
  odometer: open,
  price: open,
  condition: open,
  buyNow: false,
  yourBids: false,
  sort: 'ending',
}

function listing(id: string, startsAt: number, status: AuctionStatus, overrides: Partial<Vehicle> = {}): Listing {
  return { vehicle: makeVehicle({ id, ...overrides }), startsAt, status }
}

function ids(listings: Listing[], query: Partial<InventoryQuery>) {
  return queryListings(listings, { ...everything, ...query }).map(({ vehicle }) => vehicle.id)
}

describe('matchesSearch', () => {
  const vehicle = makeVehicle({ year: 2022, make: 'Mazda', model: 'CX-5', trim: 'GT', lot: 'A-0042' })

  it.each(['', '  ', '2022', 'mazda', 'cx-5', 'gt', 'testvin', 'a-0042', ' 2022  Mazda '])(
    'matches "%s"',
    (search) => {
      expect(matchesSearch(vehicle, search)).toBe(true)
    },
  )

  it('needs every word to match', () => {
    expect(matchesSearch(vehicle, 'mazda 2019')).toBe(false)
  })

  it('does not search other fields', () => {
    expect(matchesSearch(vehicle, 'toronto')).toBe(false)
  })
})

describe('countActiveFilters', () => {
  it('counts each filter once and ignores search and sort', () => {
    expect(countActiveFilters({ ...everything, search: 'ford', sort: 'year' })).toBe(0)
    const query = { ...everything, make: ['Ford', 'Kia'], year: { min: 2020, max: 2022 }, buyNow: true }
    expect(countActiveFilters(query)).toBe(3)
  })
})

describe('the "your bids" filter', () => {
  const listings: Listing[] = [
    listing('untouched', 1, 'live'),
    { ...listing('bid-on', 2, 'live'), isHighBidder: true },
    { ...listing('ended-bid', 3, 'ended'), isHighBidder: true },
    { ...listing('bought', 4, 'sold'), purchasePrice: 25000 },
  ]

  it('keeps vehicles the buyer has bid on or bought, whatever their status', () => {
    expect(ids(listings, { yourBids: true })).toEqual(['bid-on', 'bought', 'ended-bid'])
  })

  it('combines with the status filter', () => {
    expect(ids(listings, { yourBids: true, status: ['live'] })).toEqual(['bid-on'])
  })

  it('counts as an active filter', () => {
    expect(countActiveFilters({ ...everything, yourBids: true })).toBe(1)
  })
})

describe('the fuel, transmission and drivetrain filters', () => {
  const listings = [
    listing('gas', 1, 'live'),
    listing('electric', 2, 'live', { fuel_type: 'electric', transmission: 'single-speed' }),
    listing('rear', 3, 'live', { drivetrain: 'RWD', transmission: 'manual' }),
  ]

  it.each<[Partial<InventoryQuery>, string[]]>([
    [{ fuelType: ['electric'] }, ['electric']],
    [{ transmission: ['manual', 'single-speed'] }, ['electric', 'rear']],
    [{ drivetrain: ['RWD'] }, ['rear']],
    [{ drivetrain: ['AWD'], transmission: ['automatic'] }, ['gas']],
  ])('filters by %o', (query, expected) => {
    expect(ids(listings, query)).toEqual(expected)
    expect(countActiveFilters({ ...everything, ...query })).toBe(Object.keys(query).length)
  })
})

describe('queryListings', () => {
  const listings = [
    listing('ended-old', 1, 'ended', { year: 2018, current_bid: 9000, odometer_km: 90000 }),
    listing('upcoming', 40, 'upcoming', { year: 2024, starting_bid: 30000, odometer_km: 10 }),
    listing('ended-recent', 2, 'ended', { year: 2020, current_bid: 15000, odometer_km: 500, make: 'Ford' }),
    listing('live', 30, 'live', { year: 2022, current_bid: 20000, odometer_km: 7000, title_status: 'salvage' }),
  ]

  it('puts open auctions first by end time, then the most recently ended', () => {
    expect(ids(listings, {})).toEqual(['live', 'upcoming', 'ended-recent', 'ended-old'])
  })

  it('sorts by price, using the starting bid when there are no bids', () => {
    expect(ids(listings, { sort: 'price-low' })).toEqual(['ended-old', 'ended-recent', 'live', 'upcoming'])
    expect(ids(listings, { sort: 'price-high' })).toEqual(['upcoming', 'live', 'ended-recent', 'ended-old'])
  })

  it('sorts newest year and lowest odometer first', () => {
    expect(ids(listings, { sort: 'year' })).toEqual(['upcoming', 'live', 'ended-recent', 'ended-old'])
    expect(ids(listings, { sort: 'odometer' })).toEqual(['upcoming', 'ended-recent', 'live', 'ended-old'])
  })

  it('combines filters', () => {
    expect(ids(listings, { status: ['ended'], make: ['Ford'] })).toEqual(['ended-recent'])
    expect(ids(listings, { titleStatus: ['salvage'] })).toEqual(['live'])
    expect(ids(listings, { status: ['upcoming'], make: ['Ford'] })).toEqual([])
  })

  it('matches any of several selected values', () => {
    expect(ids(listings, { status: ['live', 'upcoming'] })).toEqual(['live', 'upcoming'])
    expect(ids(listings, { make: ['Ford', 'Mazda'] })).toHaveLength(4)
  })

  it('filters by year and odometer ranges, including both ends', () => {
    expect(ids(listings, { year: { min: 2020, max: 2022 } })).toEqual(['live', 'ended-recent'])
    expect(ids(listings, { year: { min: 2024, max: null } })).toEqual(['upcoming'])
    expect(ids(listings, { odometer: { min: null, max: 500 } })).toEqual(['upcoming', 'ended-recent'])
  })

  it('filters price on the current bid, or the starting bid with no bids', () => {
    expect(ids(listings, { price: { min: 20000, max: 30000 } })).toEqual(['live', 'upcoming'])
  })

  it('filters and sorts a sold vehicle on its purchase price', () => {
    const sold = { ...listing('sold', 1, 'sold', { current_bid: 5000 }), purchasePrice: 25000 }
    const all = [sold, listing('live', 2, 'live', { current_bid: 20000 })]
    expect(ids(all, { sort: 'price-high' })).toEqual(['sold', 'live'])
    expect(ids(all, { price: { min: 25000, max: null } })).toEqual(['sold'])
  })

  it('filters by trim', () => {
    const trims = [listing('sport', 1, 'live', { trim: 'Sport' }), listing('base', 2, 'live', { trim: 'Base' })]
    expect(ids(trims, { trim: ['Base'] })).toEqual(['base'])
  })

  it('filters and sorts by condition grade, best first', () => {
    const graded = [
      listing('fair', 1, 'live', { condition_grade: 2.5 }),
      listing('great', 2, 'live', { condition_grade: 4.8 }),
      listing('good', 3, 'live', { condition_grade: 3.6 }),
    ]
    expect(ids(graded, { sort: 'condition' })).toEqual(['great', 'good', 'fair'])
    expect(ids(graded, { condition: { min: 3.6, max: null } })).toEqual(['great', 'good'])
  })

  it('returns nothing when the minimum is above the maximum', () => {
    expect(ids(listings, { price: { min: 30000, max: 20000 } })).toEqual([])
  })

  it('keeps only vehicles that can be bought now', () => {
    const withBuyNow = [
      listing('live-buyable', 1, 'live', { buy_now_price: 20000 }),
      listing('live-outbid', 2, 'live', { buy_now_price: 20000, current_bid: 20000 }),
      listing('live-no-price', 3, 'live'),
      listing('upcoming', 4, 'upcoming', { buy_now_price: 20000 }),
    ]
    expect(ids(withBuyNow, { buyNow: true })).toEqual(['live-buyable'])
  })
})
