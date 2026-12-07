import { describe, expect, it } from 'vitest'
import { formatDuration } from './format'

describe('formatDuration', () => {
  it('shows the two largest units', () => {
    expect(formatDuration((2 * 86400 + 4 * 3600 + 59) * 1000)).toBe('2d 4h')
    expect(formatDuration((3 * 3600 + 12 * 60) * 1000)).toBe('3h 12m')
    expect(formatDuration((5 * 60 + 9) * 1000)).toBe('5m 9s')
  })

  it('never goes below zero', () => {
    expect(formatDuration(-1000)).toBe('0m 0s')
  })
})
