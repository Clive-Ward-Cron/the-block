import { useSyncExternalStore } from 'react'

// The card grid's breakpoints (Tailwind's sm and xl).
const twoColumns = window.matchMedia('(min-width: 40rem)')
const threeColumns = window.matchMedia('(min-width: 80rem)')

function subscribe(onChange: () => void) {
  twoColumns.addEventListener('change', onChange)
  threeColumns.addEventListener('change', onChange)
  return () => {
    twoColumns.removeEventListener('change', onChange)
    threeColumns.removeEventListener('change', onChange)
  }
}

function getColumnCount() {
  if (threeColumns.matches) return 3
  return twoColumns.matches ? 2 : 1
}

/** How many cards fit across. The virtual list needs the number to split results into rows. */
export function useColumnCount() {
  return useSyncExternalStore(subscribe, getColumnCount)
}
