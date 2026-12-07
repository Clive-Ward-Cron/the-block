import { getPrice } from '../domain/inventory'
import { vehicles } from './vehicles'

// The choices the filters offer. Built once when the app starts, because the dataset never
// changes. A real platform would get this from a backend's vehicle catalog.

export interface Option {
  value: string
  label: string
}

function optionsFrom(values: string[], toLabel = (value: string) => value): Option[] {
  return [...new Set(values)].sort().map((value) => ({ value, label: toLabel(value) }))
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

export const filterOptions = {
  status: [
    { value: 'live', label: 'Live' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'ended', label: 'Ended' },
    { value: 'sold', label: 'Sold' },
  ],
  make: optionsFrom(vehicles.map((vehicle) => vehicle.make)),
  trim: optionsFrom(vehicles.map((vehicle) => vehicle.trim)),
  bodyStyle: optionsFrom(vehicles.map((vehicle) => vehicle.body_style), capitalize),
  province: optionsFrom(vehicles.map((vehicle) => vehicle.province)),
  titleStatus: optionsFrom(vehicles.map((vehicle) => vehicle.title_status), capitalize),
  fuelType: optionsFrom(vehicles.map((vehicle) => vehicle.fuel_type), capitalize),
  transmission: optionsFrom(vehicles.map((vehicle) => vehicle.transmission), capitalize),
  drivetrain: optionsFrom(vehicles.map((vehicle) => vehicle.drivetrain)),
}

const trimsByMake = new Map<string, string[]>()
for (const { make, trim } of vehicles) {
  trimsByMake.set(make, [...(trimsByMake.get(make) ?? []), trim])
}

/** Trims of the selected makes (all trims if none), plus any already selected so they can be unticked. */
export function getTrimOptions(makes: string[], selected: string[]): Option[] {
  if (makes.length === 0) return filterOptions.trim
  return optionsFrom([...makes.flatMap((make) => trimsByMake.get(make) ?? []), ...selected])
}

/** The lowest and highest value, widened to whole steps. */
function boundsOf(values: number[], step: number) {
  return {
    min: Math.floor(Math.min(...values) / step) * step,
    max: Math.ceil(Math.max(...values) / step) * step,
  }
}

export const sliderBounds = {
  year: boundsOf(vehicles.map((vehicle) => vehicle.year), 1),
  price: boundsOf(vehicles.map(getPrice), 500),
  odometer: { ...boundsOf(vehicles.map((vehicle) => vehicle.odometer_km), 5000), min: 0 },
  condition: { ...boundsOf(vehicles.map((vehicle) => vehicle.condition_grade), 1), max: 5 },
}
