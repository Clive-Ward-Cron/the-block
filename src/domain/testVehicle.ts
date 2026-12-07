import type { Vehicle } from './types'

/** Builds a vehicle for tests: no bids, no reserve, no buy-now unless overridden. */
export function makeVehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id: 'test-id',
    vin: 'TESTVIN0000000000',
    year: 2022,
    make: 'Mazda',
    model: 'CX-5',
    trim: 'GT',
    body_style: 'SUV',
    exterior_color: 'Blue',
    interior_color: 'Black',
    engine: '2.5L I4',
    transmission: 'automatic',
    drivetrain: 'AWD',
    odometer_km: 50000,
    fuel_type: 'gasoline',
    condition_grade: 4,
    condition_report: 'Clean.',
    damage_notes: [],
    title_status: 'clean',
    province: 'Ontario',
    city: 'Toronto',
    auction_start: '2026-04-01T09:00:00',
    starting_bid: 10000,
    reserve_price: null,
    buy_now_price: null,
    images: [],
    selling_dealership: 'Test Motors',
    lot: 'A-0001',
    current_bid: null,
    bid_count: 0,
    ...overrides,
  }
}
