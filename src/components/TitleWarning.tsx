import type { Vehicle } from '../domain/types'

/** Warning for salvage and rebuilt titles. `title_status` is the source of truth. */
export function TitleWarning({ vehicle }: { vehicle: Vehicle }) {
  const { title_status } = vehicle
  if (title_status === 'clean') return null

  return (
    <p className="rounded-md border border-amber-400 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">
      {title_status === 'salvage' ? 'Salvage title' : 'Rebuilt title'}
    </p>
  )
}
