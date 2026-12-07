import { describe, expect, it } from 'vitest'
import data from '../../data/vehicles.json'
import { makeVehicle } from './testVehicle'
import { hasTitleConflict } from './title'
import type { Vehicle } from './types'

describe('hasTitleConflict', () => {
  const report = 'Salvage title. Repaired.'

  it('flags a salvage report on a title that is not salvage', () => {
    expect(hasTitleConflict(makeVehicle({ condition_report: report }))).toBe(true)
  })

  it('does not flag a title that agrees', () => {
    expect(hasTitleConflict(makeVehicle({ condition_report: report, title_status: 'salvage' }))).toBe(false)
  })

  it('finds the 4 conflicts in the dataset', () => {
    expect((data as Vehicle[]).filter(hasTitleConflict)).toHaveLength(4)
  })
})
