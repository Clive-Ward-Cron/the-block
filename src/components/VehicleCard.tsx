import { canBuyNow, getReserveStatus, type ReserveStatus } from '../domain/bidding'
import { formatDuration, formatMoney, formatOdometer } from '../domain/format'
import { getPrice, type Listing } from '../domain/inventory'
import { getEndTime } from '../domain/schedule'
import { StatusBadge } from './StatusBadge'
import { TitleBadge } from './TitleBadge'
import { VehicleImage } from './VehicleImage'

const reserveLabels: Record<ReserveStatus, string> = {
  none: 'No reserve',
  met: 'Reserve met',
  'not-met': 'Reserve not met',
}

function getPriceLabel({ vehicle, status }: Listing): string {
  if (vehicle.current_bid === null) return 'Starting bid'
  return status === 'ended' ? 'Final bid' : 'Current bid'
}

function getTimeText({ startsAt, status }: Listing, now: number): string {
  if (status === 'upcoming') return `Starts in ${formatDuration(startsAt - now)}`
  if (status === 'live') return `Ends in ${formatDuration(getEndTime(startsAt) - now)}`
  return status === 'sold' ? 'Bidding closed' : 'Auction ended'
}

export function VehicleCard({ listing, now }: { listing: Listing; now: number }) {
  const { vehicle, status } = listing
  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`
  const { bid_count, buy_now_price } = vehicle

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="relative">
        <VehicleImage src={vehicle.images[0]} alt={`Photo of ${name}`} />
        <div className="absolute top-2 left-2">
          <StatusBadge status={status} />
        </div>
        <div className="absolute top-2 right-2">
          <TitleBadge vehicle={vehicle} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h2 className="font-semibold">{name}</h2>
          <p className="text-sm text-slate-600">{vehicle.trim}</p>
        </div>

        <div>
          <p className="text-sm text-slate-600">{getPriceLabel(listing)}</p>
          <p className="text-2xl font-bold tabular-nums">{formatMoney(getPrice(vehicle))}</p>
          <p className="text-sm text-slate-600">
            {bid_count === 0 ? 'No bids' : `${bid_count} ${bid_count === 1 ? 'bid' : 'bids'}`}
            {', '}
            {reserveLabels[getReserveStatus(vehicle)].toLowerCase()}
          </p>
        </div>

        <p className="text-sm font-medium tabular-nums">{getTimeText(listing, now)}</p>

        {/* Pushed to the bottom, so details and buttons line up across a row of cards. */}
        <div className="mt-auto space-y-3">
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 border-t border-slate-200 pt-3 text-sm">
            <dt className="text-slate-600">Condition</dt>
            <dd className="text-right">{vehicle.condition_grade.toFixed(1)} out of 5</dd>
            <dt className="text-slate-600">Odometer</dt>
            <dd className="text-right">{formatOdometer(vehicle.odometer_km)}</dd>
            <dt className="text-slate-600">Location</dt>
            <dd className="text-right">
              {vehicle.city}, {vehicle.province}
            </dd>
            <dt className="text-slate-600">Lot</dt>
            <dd className="text-right">{vehicle.lot}</dd>
          </dl>

          {/* Bidding and buying are not wired up yet: that is plan step 5. */}
          {status === 'live' && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-label={`Bid on ${name}`}
                className="h-12 flex-1 rounded-md bg-accent px-4 font-semibold text-white"
              >
                Bid
              </button>
              {buy_now_price !== null && canBuyNow(vehicle, status) && (
                <button
                  type="button"
                  aria-label={`Buy now ${formatMoney(buy_now_price)}: ${name}`}
                  className="h-12 flex-1 rounded-md border-2 border-accent px-3 font-semibold whitespace-nowrap text-accent"
                >
                  Buy now {formatMoney(buy_now_price)}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
