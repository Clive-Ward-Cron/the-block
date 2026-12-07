import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { BidResult } from '../domain/bidding'
import { CLICK_DEBOUNCE, createClickDebounce } from '../domain/debounce'
import { formatMoney } from '../domain/format'
import { buyNow, placeBid } from '../state/store'
import { ConfirmStep } from './ConfirmStep'

interface Props {
  vehicleId: string
  minimumBid: number
  /** Null when buy-now is not offered. */
  buyNowPrice: number | null
  /** What submitting this amount would do. */
  evaluate: (amount: number) => BidResult
  /** 'bid' puts the cursor in the bid field; 'buy-now' opens that confirm step. */
  action?: 'bid' | 'buy-now'
}

/** What is waiting to be confirmed. */
type Pending =
  | { type: 'bid'; amount: number }
  /** bidAmount is set when a bid reached the buy-now price. */
  | { type: 'buy-now'; price: number; bidAmount?: number }

/** The bid form and buy-now button for a live auction, each with a confirm step. */
export function BidActions({ vehicleId, minimumBid, buyNowPrice, evaluate, action }: Props) {
  const [amount, setAmount] = useState('')
  const [pending, setPending] = useState<Pending | null>(() =>
    action === 'buy-now' && buyNowPrice !== null ? { type: 'buy-now', price: buyNowPrice } : null,
  )
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  // One debounce for every button here, because they replace each other on screen. Arriving from a
  // card's Buy now starts it, so that double-click can't confirm the purchase.
  const [accept] = useState(() =>
    createClickDebounce(CLICK_DEBOUNCE, action === 'buy-now' ? Date.now() : undefined),
  )

  /** Wraps a click handler so it runs only for a click the debounce accepts. */
  function once(handler: () => void) {
    return () => {
      if (accept(Date.now())) handler()
    }
  }

  // An effect rather than autoFocus: it has to run after the page has scrolled to the top.
  useEffect(() => {
    if (action === 'bid') input.current!.focus()
  }, [action])

  function explain(result: BidResult): string {
    if (result.type !== 'rejected') return ''
    if (result.reason === 'not-live') return 'This auction is no longer live. No bid was placed.'
    if (result.reason === 'not-whole-dollars') return 'Enter a whole dollar amount, with no cents.'
    return `Your bid must be at least ${formatMoney(minimumBid)}.`
  }

  function reviewBid() {
    setNotice('')
    if (amount === '') {
      setError('Enter a bid amount.')
      return
    }
    const result = evaluate(Number(amount))
    setError(explain(result))
    if (result.type === 'bid') setPending(result)
    if (result.type === 'buy-now') setPending({ ...result, bidAmount: Number(amount) })
  }

  function submitBid(event: FormEvent) {
    // Before the debounce: an ignored submit must still not reload the page.
    event.preventDefault()
    once(reviewBid)()
  }

  function confirmBid(bid: number) {
    const result = placeBid(vehicleId, bid)
    setPending(null)
    setError(explain(result))
    if (result.type === 'bid') {
      setAmount('')
      setNotice(`Your bid of ${formatMoney(result.amount)} was placed.`)
    }
  }

  function confirmBuyNow() {
    // On success the auction is sold, so this form is removed and the panel says so.
    const bought = buyNow(vehicleId)
    setPending(null)
    if (!bought) setError('Buy now is no longer available. Nothing was purchased.')
  }

  return (
    <div className="space-y-4">
      {pending?.type === 'bid' && (
        <ConfirmStep
          title={`Place a bid of ${formatMoney(pending.amount)}?`}
          confirmLabel="Confirm bid"
          onConfirm={once(() => confirmBid(pending.amount))}
          onCancel={once(() => setPending(null))}
        >
          You will be the high bidder. If you still are when the auction ends, and any reserve has been met, you win. No
          payment is taken.
        </ConfirmStep>
      )}

      {pending?.type === 'buy-now' && (
        <ConfirmStep
          title={`Buy now for ${formatMoney(pending.price)}?`}
          confirmLabel="Confirm purchase"
          onConfirm={once(confirmBuyNow)}
          onCancel={once(() => setPending(null))}
        >
          {pending.bidAmount !== undefined &&
            `Your bid of ${formatMoney(pending.bidAmount)} reaches the buy-now price, so you would buy at that price instead. `}
          Bidding closes straight away and the vehicle is marked as sold to you, even if the reserve has not been met. No
          payment is taken.
        </ConfirmStep>
      )}

      {pending === null && (
        <>
          {/* noValidate: the messages below replace the browser's. */}
          <form onSubmit={submitBid} noValidate className="space-y-2">
            <label htmlFor="bid-amount" className="block text-sm font-semibold">
              Your bid (CAD)
            </label>
            <input
              ref={input}
              id="bid-amount"
              type="number"
              inputMode="numeric"
              min={minimumBid}
              step={1}
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                setError('')
              }}
              aria-invalid={error !== ''}
              aria-describedby="bid-help bid-error"
              className="h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base tabular-nums"
            />
            <p id="bid-help" className="text-sm text-slate-600">
              Minimum bid {formatMoney(minimumBid)}, in whole dollars.
            </p>
            <p id="bid-error" role="alert" className="text-sm font-medium text-red-700 empty:hidden">
              {error}
            </p>
            <button type="submit" className="h-12 w-full rounded-md bg-accent px-4 font-semibold text-white">
              Place bid
            </button>
          </form>

          {buyNowPrice !== null && (
            <div className="space-y-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={once(() => {
                  setNotice('')
                  setError('')
                  setPending({ type: 'buy-now', price: buyNowPrice })
                })}
                className="h-12 w-full rounded-md border-2 border-accent px-4 font-semibold text-accent"
              >
                Buy now {formatMoney(buyNowPrice)}
              </button>
              <p className="text-sm text-slate-600">
                Buy at this price without waiting for the auction to end. Bidding then closes, even if the reserve has
                not been met.
              </p>
            </div>
          )}
        </>
      )}

      <p role="status" className="text-sm font-medium empty:hidden">
        {notice}
      </p>
    </div>
  )
}
