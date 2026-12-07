import type { Listing } from '../domain/inventory'
import { getEndTime, getUrgency, type Urgency } from '../domain/schedule'
import { getTimeText } from './listingText'

const urgentBox = 'rounded-md px-3 py-2 text-lg font-bold'
const plain = 'text-sm font-medium'

const styles: Record<Urgency, string> = {
  'final-hour': `${urgentBox} bg-red-100 text-red-800`,
  'final-day': `${urgentBox} bg-amber-100 text-amber-900`,
  none: plain,
}

/** The auction's timing. A live countdown stands out more as the end gets closer. */
export function TimeText({ listing, now }: { listing: Listing; now: number }) {
  const { status, startsAt } = listing
  const style = status === 'live' ? styles[getUrgency(getEndTime(startsAt) - now)] : plain

  return <p className={`tabular-nums ${style}`}>{getTimeText(listing, now)}</p>
}
