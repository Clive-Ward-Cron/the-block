export const CLICK_DEBOUNCE = 500

/**
 * A leading-edge debounce for clicks: the first runs at once, and any that follow within `wait`
 * are ignored. An ignored click restarts the wait, so rapid clicking only ever counts once.
 *
 * Share one between buttons that replace each other on screen, so the second click of a
 * double-click can't press the next button.
 *
 * `startedAt` begins a wait straight away, for a button that appears under a click already made.
 */
export function createClickDebounce(wait: number, startedAt = -Infinity) {
  let lastClick = startedAt

  /** Call on each click. True means act on it. */
  return function accept(now: number): boolean {
    const accepted = now - lastClick >= wait
    lastClick = now
    return accepted
  }
}
