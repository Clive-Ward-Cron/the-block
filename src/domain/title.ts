import type { Vehicle } from './types'

/** The condition report says salvage, but the title field says something else. */
export function hasTitleConflict(vehicle: Vehicle): boolean {
  return vehicle.title_status !== 'salvage' && /salvage title/i.test(vehicle.condition_report)
}
