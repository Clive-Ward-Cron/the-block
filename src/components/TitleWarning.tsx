import { hasTitleConflict } from '../domain/title'
import type { Vehicle } from '../domain/types'

/** Plain-language warning for salvage and rebuilt titles, and for conflicting records. */
export function TitleWarning({ vehicle }: { vehicle: Vehicle }) {
  const { title_status } = vehicle
  const conflict = hasTitleConflict(vehicle)
  if (title_status === 'clean' && !conflict) return null

  return (
    <div className="rounded-md border border-amber-400 bg-amber-50 px-3 py-2 text-sm text-amber-950">
      {title_status === 'salvage' && (
        <p>
          <strong>Salvage title.</strong> An insurer has written this vehicle off.
        </p>
      )}
      {title_status === 'rebuilt' && (
        <p>
          <strong>Rebuilt title.</strong> Written off in the past, then repaired.
        </p>
      )}
      {conflict && (
        <p>
          <strong>Title information conflicts,</strong> verify before bidding.
        </p>
      )}
    </div>
  )
}
