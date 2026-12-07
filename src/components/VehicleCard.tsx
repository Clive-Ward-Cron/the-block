import { Link } from 'react-router'
import { canBuyNow, getReserveStatus } from '../domain/bidding'
import { formatMoney, formatOdometer } from '../domain/format'
import { getPrice, type Listing } from '../domain/inventory'
import { getBidCountText, getPriceLabel, getTimeText, getVehicleName, reserveLabels } from './listingText'
import { StatusBadge } from './StatusBadge'
import { TitleBadge } from './TitleBadge'
import { VehicleImage } from './VehicleImage'

export function VehicleCard({ listing, now }: { listing: Listing; now: number }) {
  const { vehicle, status } = listing
  const name = getVehicleName(vehicle)
  const { bid_count, buy_now_price } = vehicle

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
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
          <h2 className="font-semibold">
            {/* The ::after covers the whole card, so clicking anywhere on it opens the vehicle. */}
            <Link to={`/vehicles/${vehicle.id}`} state={{ fromInventory: true }} className="after:absolute after:inset-0">
              {name}
            </Link>
          </h2>
          <p className="text-sm text-slate-600">{vehicle.trim}</p>
        </div>

        <div>
          <p className="text-sm text-slate-600">{getPriceLabel(listing)}</p>
          <p className="text-2xl font-bold tabular-nums">{formatMoney(getPrice(vehicle))}</p>
          <p className="text-sm text-slate-600">
            {getBidCountText(bid_count)}
            {', '}
            {reserveLabels[getReserveStatus(vehicle)].toLowerCase()}
          </p>
          {status === 'upcoming' && buy_now_price !== null && (
            <p className="text-sm font-medium">Buy now price {formatMoney(buy_now_price)} once live</p>
          )}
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
            <div className="relative z-10 flex flex-wrap gap-2">
              {/* z-10 keeps these above the card-wide link. */}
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
