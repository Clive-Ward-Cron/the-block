import { Link } from 'react-router'
import { canBuyNow, getReserveStatus } from '../domain/bidding'
import { formatMoney, formatOdometer } from '../domain/format'
import { getListingPrice, type Listing } from '../domain/inventory'
import { getBidCountText, getBuyerStanding, getPriceLabel, getStandingStyle, getVehicleName, reserveLabels } from './listingText'
import { CardPhotos } from './CardPhotos'
import { StatusBadge } from './StatusBadge'
import { TimeText } from './TimeText'
import { TitleBadge } from './TitleBadge'

export function VehicleCard({ listing, now }: { listing: Listing; now: number }) {
  const { vehicle, status } = listing
  const name = getVehicleName(vehicle)
  const { bid_count, buy_now_price } = vehicle
  const standing = getBuyerStanding(listing)
  const reserveLabel = reserveLabels[getReserveStatus(vehicle)]
  // Left out once sold, and when the buyer's standing already says it.
  const showReserve = status !== 'sold' && standing !== reserveLabel

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="relative">
        <CardPhotos vehicleId={vehicle.id} images={vehicle.images} name={name} />
        {/* z-10 keeps the badges above the photos on phones. */}
        <div className="absolute top-2 left-2 z-10">
          <StatusBadge status={status} />
        </div>
        <div className="absolute top-2 right-2 z-10">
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
          <p className="text-2xl font-bold tabular-nums">{formatMoney(getListingPrice(listing))}</p>
          <p className="text-sm text-slate-600">
            {getBidCountText(bid_count)}
            {showReserve && `, ${reserveLabel.toLowerCase()}`}
          </p>
          {standing && (
            <p className={`mt-2 inline-block rounded-md border px-2 py-1 text-sm font-semibold ${getStandingStyle(standing)}`}>
              {standing}
            </p>
          )}
          {status === 'upcoming' && buy_now_price !== null && (
            <p className="text-sm font-medium">Buy now price {formatMoney(buy_now_price)} once live</p>
          )}
        </div>

        <TimeText listing={listing} now={now} />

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

          {/* Bidding happens on the vehicle page, where the buyer can see its condition first. */}
          {status === 'live' && (
            <div className="relative z-10 flex flex-wrap gap-2">
              {/* z-10 keeps these above the card-wide link. */}
              <Link
                to={`/vehicles/${vehicle.id}`}
                state={{ fromInventory: true, action: 'bid' }}
                aria-label={`Bid on ${name}`}
                className="flex h-12 flex-1 items-center justify-center rounded-md bg-accent px-4 font-semibold text-white"
              >
                Bid
              </Link>
              {buy_now_price !== null && canBuyNow(vehicle, status) && (
                <Link
                  to={`/vehicles/${vehicle.id}`}
                  state={{ fromInventory: true, action: 'buy-now' }}
                  aria-label={`Buy now ${formatMoney(buy_now_price)}: ${name}`}
                  className="flex h-12 flex-1 items-center justify-center rounded-md bg-buy px-3 font-semibold whitespace-nowrap text-white"
                >
                  Buy now {formatMoney(buy_now_price)}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
