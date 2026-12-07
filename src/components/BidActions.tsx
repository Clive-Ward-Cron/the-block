import { useState, type FormEvent } from 'react'
import { formatMoney } from '../domain/format'

interface Props {
  minimumBid: number
  /** Null when buy-now is not offered. */
  buyNowPrice: number | null
}

/**
 * The bid form and buy-now button for a live auction. A placeholder until plan step 5:
 * nothing is placed or saved, and the buyer is told so.
 */
export function BidActions({ minimumBid, buyNowPrice }: Props) {
  const [amount, setAmount] = useState('')
  const [notice, setNotice] = useState('')

  function submitBid(event: FormEvent) {
    event.preventDefault()
    // Step 5: evaluateBid() with a fresh status, then a confirm step, then save to the store.
    setNotice('Bidding is not available yet. No bid was placed.')
  }

  function buyNow() {
    // Step 5: a confirm step, then record the purchase in the store.
    setNotice('Buy now is not available yet. Nothing was purchased.')
  }

  return (
    <div className="space-y-4">
      {/* noValidate: step 5 shows its own messages instead of the browser's. */}
      <form onSubmit={submitBid} noValidate className="space-y-2">
        <label htmlFor="bid-amount" className="block text-sm font-semibold">
          Your bid (CAD)
        </label>
        <input
          id="bid-amount"
          type="number"
          inputMode="numeric"
          min={minimumBid}
          step={1}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          aria-describedby="bid-help"
          className="h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base tabular-nums"
        />
        <p id="bid-help" className="text-sm text-slate-600">
          Minimum bid {formatMoney(minimumBid)}, in whole dollars.
        </p>
        <button type="submit" className="h-12 w-full rounded-md bg-accent px-4 font-semibold text-white">
          Place bid
        </button>
      </form>

      {buyNowPrice !== null && (
        <div className="space-y-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={buyNow}
            className="h-12 w-full rounded-md border-2 border-accent px-4 font-semibold text-accent"
          >
            Buy now {formatMoney(buyNowPrice)}
          </button>
          <p className="text-sm text-slate-600">
            Buy at this price without waiting for the auction to end. Bidding then closes, even if the reserve has not
            been met.
          </p>
        </div>
      )}

      <p role="status" className="text-sm font-medium">
        {notice}
      </p>
    </div>
  )
}
