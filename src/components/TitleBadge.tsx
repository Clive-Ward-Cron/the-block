import type { Vehicle } from '../domain/types'

/** The card's short form of the title warning, laid over the photo like the status badge. */
export function TitleBadge({ vehicle }: { vehicle: Vehicle }) {
  const { title_status } = vehicle
  if (title_status === 'clean') return null

  return (
    <span className="rounded-full border border-amber-400 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-950 shadow-sm">
      {title_status === 'salvage' ? 'Salvage title' : 'Rebuilt title'}
    </span>
  )
}
