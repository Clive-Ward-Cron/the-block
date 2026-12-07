import { useEffect, useRef, useState } from 'react'
import { canBuyNow, evaluateBid, getMinimumBid, getReserveStatus, type ReserveStatus } from '../domain/bidding'
import { formatMoney } from '../domain/format'
import { getListingPrice, type Listing } from '../domain/inventory'
import type { Vehicle } from '../domain/types'
import { BidActions } from './BidActions'
import { getBidCountText, getBuyerStanding, getPriceLabel, getStandingStyle, reserveLabels } from './listingText'
import { StatusBadge } from './StatusBadge'
import { TimeText } from './TimeText'

const reserveHelp: Record<ReserveStatus, string> = {
  none: 'The seller has not set a minimum sale price.',
  'no-bids': 'The seller has a minimum sale price.',
  met: 'Bidding has reached the seller’s minimum sale price.',
  'not-met': 'The seller has a minimum sale price that bidding has not reached.',
}

/** What happened on an auction that has ended. */
function getOutcomeText(vehicle: Vehicle): string {
  if (vehicle.bid_count === 0) return 'This auction ended with no bids.'
  if (getReserveStatus(vehicle) === 'not-met') {
    return 'Bidding ended below the seller’s minimum sale price, so the vehicle did not sell.'
  }
  return 'Bidding has closed on this vehicle.'
}

interface Props {
  listing: Listing
  now: number
  /** What the buyer pressed on the inventory card, if that is how they got here. */
  action?: 'bid' | 'buy-now'
}

/** Price, auction state and the ways to bid or buy. */
export function BidPanel({ listing, now, action }: Props) {
  const { vehicle, status } = listing
  const standing = getBuyerStanding(listing)
  const reserve = getReserveStatus(vehicle)
  // The reserve no longer matters on a sold vehicle, and an unmet one may already be the buyer's standing.
  const showReserve = status !== 'sold' && standing !== reserveLabels[reserve]
  const buyNowPrice = canBuyNow(vehicle, status) ? vehicle.buy_now_price : null
  const standingBox = useRef<HTMLDivElement>(null)
  /** Says that a bid has just been placed. */
  const [notice, setNotice] = useState('')
  const justBought = useRef(false)

  // A purchase removes the button that had focus, so move it to "Sold to you".
  useEffect(() => {
    if (status === 'sold' && justBought.current) standingBox.current!.focus()
  }, [status])

  return (
    <section aria-label="Auction" className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <StatusBadge status={status} />
        <TimeText listing={listing} now={now} />
      </div>

      <div>
        <p className="text-sm text-slate-600">{getPriceLabel(listing)}</p>
        <p className="text-3xl font-bold tabular-nums">{formatMoney(getListingPrice(listing))}</p>
        <p className="text-sm text-slate-600">
          {getBidCountText(vehicle.bid_count)}
          {vehicle.current_bid !== null && `, starting bid was ${formatMoney(vehicle.starting_bid)}`}
        </p>
      </div>

      {/* Rendered even when empty, so screen readers announce the text when it appears. */}
      <div
        ref={standingBox}
        tabIndex={-1}
        role="status"
        className={standing ? `rounded-md border-2 p-3 ${getStandingStyle(standing)}` : 'empty:m-0'}
      >
        {standing ? <p className="text-lg font-bold">{standing}</p> : null}
        {status === 'live' && notice ? <p className="text-sm">{notice}</p> : null}
      </div>

      {status === 'sold' && <p className="text-sm">Bidding is closed on this vehicle. No payment was taken.</p>}

      {showReserve && (
        <div className="border-t border-slate-200 pt-3 text-sm">
          <p className="font-semibold">{reserveLabels[reserve]}</p>
          {status !== 'ended' && <p className="text-slate-600">{reserveHelp[reserve]}</p>}
        </div>
      )}

      {status === 'upcoming' && vehicle.buy_now_price !== null && (
        <div className="border-t border-slate-200 pt-3 text-sm">
          <p className="font-semibold">Buy now price {formatMoney(vehicle.buy_now_price)}</p>
          <p className="text-slate-600">You can buy at this price once the auction is live.</p>
        </div>
      )}

      {status === 'upcoming' && <p className="text-sm">Bidding opens when the auction starts.</p>}
      {status === 'ended' && <p className="text-sm">{getOutcomeText(vehicle)}</p>}
      {status === 'live' && (
        <BidActions
          vehicleId={vehicle.id}
          minimumBid={getMinimumBid(vehicle)}
          buyNowPrice={buyNowPrice}
          evaluate={(amount) => evaluateBid(vehicle, amount, status)}
          action={action}
          onBought={() => (justBought.current = true)}
          onNotice={setNotice}
        />
      )}
    </section>
  )
}
