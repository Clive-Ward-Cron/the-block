import { canBuyNow } from './bidding'
import { getEndTime } from './schedule'
import type { AuctionStatus, Vehicle } from './types'

/** A vehicle together with its place in the schedule right now. */
export interface Listing {
  vehicle: Vehicle
  startsAt: number
  status: AuctionStatus
  /** The buyer placed the current bid. */
  isHighBidder?: boolean
  /** Set once the buyer has bought the vehicle. */
  purchasePrice?: number
}

export type Sort = 'ending' | 'price-low' | 'price-high' | 'year' | 'odometer' | 'condition'

/** Both ends are included. Null means that end is open. */
export interface Range {
  min: number | null
  max: number | null
}

/** An empty list, an open range or false means "don't filter on this". */
export interface InventoryQuery {
  search: string
  status: string[]
  make: string[]
  trim: string[]
  bodyStyle: string[]
  province: string[]
  titleStatus: string[]
  fuelType: string[]
  transmission: string[]
  drivetrain: string[]
  year: Range
  odometer: Range
  price: Range
  condition: Range
  buyNow: boolean
  /** Only vehicles the buyer has bid on or bought. */
  yourBids: boolean
  sort: Sort
}

/** The price shown on a card: the current bid, or the starting bid before any bids. */
export function getPrice(vehicle: Vehicle): number {
  return vehicle.current_bid ?? vehicle.starting_bid
}

/** The price shown for a listing, which is the purchase price once it is sold. */
export function getListingPrice({ vehicle, purchasePrice }: Listing): number {
  return purchasePrice ?? getPrice(vehicle)
}

/** Every word of the search must appear in the year, make, model, trim, VIN or lot. */
export function matchesSearch(vehicle: Vehicle, search: string): boolean {
  const { year, make, model, trim, vin, lot } = vehicle
  const text = `${year} ${make} ${model} ${trim} ${vin} ${lot}`.toLowerCase()
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}

/** Open auctions by soonest end, then closed ones with the most recently ended first. */
function compareEnding(a: Listing, b: Listing): number {
  const isClosed = ({ status }: Listing) => status === 'ended' || status === 'sold'
  if (isClosed(a) !== isClosed(b)) return isClosed(a) ? 1 : -1

  const difference = getEndTime(a.startsAt) - getEndTime(b.startsAt)
  return isClosed(a) ? -difference : difference
}

const comparators: Record<Sort, (a: Listing, b: Listing) => number> = {
  ending: compareEnding,
  'price-low': (a, b) => getListingPrice(a) - getListingPrice(b),
  'price-high': (a, b) => getListingPrice(b) - getListingPrice(a),
  year: (a, b) => b.vehicle.year - a.vehicle.year,
  odometer: (a, b) => a.vehicle.odometer_km - b.vehicle.odometer_km,
  condition: (a, b) => b.vehicle.condition_grade - a.vehicle.condition_grade,
}

/** Matches any of the selected values. */
function isSelected(selected: string[], value: string): boolean {
  return selected.length === 0 || selected.includes(value)
}

function isInRange(value: number, { min, max }: Range): boolean {
  return (min === null || value >= min) && (max === null || value <= max)
}

/** How many filters are in use. Search and sort don't count. */
export function countActiveFilters(query: InventoryQuery): number {
  const lists = [
    query.status,
    query.make,
    query.trim,
    query.bodyStyle,
    query.province,
    query.titleStatus,
    query.fuelType,
    query.transmission,
    query.drivetrain,
  ]
  const ranges = [query.year, query.odometer, query.price, query.condition]
  return [
    ...lists.map((list) => list.length > 0),
    ...ranges.map(({ min, max }) => min !== null || max !== null),
    query.buyNow,
    query.yourBids,
  ].filter(Boolean).length
}

export function queryListings(listings: Listing[], query: InventoryQuery): Listing[] {
  const matches = listings.filter((listing) => {
    const { vehicle, status } = listing
    return (
      matchesSearch(vehicle, query.search) &&
      isSelected(query.status, status) &&
      isSelected(query.make, vehicle.make) &&
      isSelected(query.trim, vehicle.trim) &&
      isSelected(query.bodyStyle, vehicle.body_style) &&
      isSelected(query.province, vehicle.province) &&
      isSelected(query.titleStatus, vehicle.title_status) &&
      isSelected(query.fuelType, vehicle.fuel_type) &&
      isSelected(query.transmission, vehicle.transmission) &&
      isSelected(query.drivetrain, vehicle.drivetrain) &&
      isInRange(vehicle.year, query.year) &&
      isInRange(vehicle.odometer_km, query.odometer) &&
      isInRange(getListingPrice(listing), query.price) &&
      isInRange(vehicle.condition_grade, query.condition) &&
      (!query.buyNow || canBuyNow(vehicle, status)) &&
      // No rivals are simulated, so a vehicle the buyer bid on always has them as high bidder.
      (!query.yourBids || listing.isHighBidder === true || listing.purchasePrice !== undefined)
    )
  })
  return matches.sort(comparators[query.sort])
}
