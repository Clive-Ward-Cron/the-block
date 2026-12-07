import { describe, expect, it } from 'vitest'
import { createClickDebounce } from './clickDebounce'

describe('createClickDebounce', () => {
  it('accepts the first click and ignores one that follows quickly', () => {
    const accept = createClickDebounce(500)
    expect(accept(1000)).toBe(true)
    expect(accept(1100)).toBe(false)
  })

  it('accepts again once the clicks have paused', () => {
    const accept = createClickDebounce(500)
    accept(1000)
    expect(accept(1500)).toBe(true)
  })

  it('keeps ignoring clicks that continue without a pause', () => {
    const accept = createClickDebounce(500)
    accept(1000)
    expect(accept(1400)).toBe(false)
    expect(accept(1800)).toBe(false)
  })

  it('can start already waiting', () => {
    const accept = createClickDebounce(500, 1000)
    expect(accept(1200)).toBe(false)
  })
})
