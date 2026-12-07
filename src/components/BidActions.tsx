import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { BidResult } from '../domain/bidding'
import { formatMoney } from '../domain/format'
import { buyNow, placeBid } from '../state/store'
import { CLICK_DEBOUNCE, createClickDebounce } from './clickDebounce'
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
  /** Called when the buyer completes a purchase. */
  onBought: () => void
  /** Reports a placed bid, or '' to clear it. The panel shows it near the price. */
  onNotice: (notice: string) => void
}

/** What is waiting to be confirmed. */
type Pending =
  | { type: 'bid'; amount: number }
  /** bidAmount is set when a bid reached the buy-now price. */
  | { type: 'buy-now'; price: number; bidAmount?: number }

/** The bid form and buy-now button for a live auction, each with a confirm step. */
export function BidActions({ vehicleId, minimumBid, buyNowPrice, evaluate, action, onBought, onNotice }: Props) {
  const [amount, setAmount] = useState('')
  const [pending, setPending] = useState<Pending | null>(() =>
    action === 'buy-now' && buyNowPrice !== null ? { type: 'buy-now', price: buyNowPrice } : null,
  )
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const buyButton = useRef<HTMLButtonElement>(null)
  /** What to focus once the confirm step closes and the form is back. */
  const [focusNext, setFocusNext] = useState<'bid' | 'buy-now' | null>(null)
  // Near the buy-now price, the next bid would already reach it.
  const onlyBuyNow = buyNowPrice !== null && minimumBid >= buyNowPrice
  const lowestAmount = onlyBuyNow ? buyNowPrice : minimumBid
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

  useEffect(() => {
    if (pending !== null || focusNext === null) return
    const target = focusNext === 'buy-now' ? buyButton : input
    // The buy-now button can be gone, if another tab's bid passed that price.
    target.current?.focus()
  }, [pending, focusNext])

  /** Closes the confirm step, which would otherwise leave keyboard focus nowhere. */
  function closeConfirm(next: 'bid' | 'buy-now') {
    setFocusNext(next)
    setPending(null)
  }

  function explain(result: BidResult): string {
    if (result.type !== 'rejected') return ''
    if (result.reason === 'not-live') return 'This auction is no longer live. No bid was placed.'
    if (result.reason === 'not-whole-dollars') return 'Enter a whole dollar amount, with no cents.'
    if (onlyBuyNow) return `A bid now has to reach the buy-now price of ${formatMoney(lowestAmount)}.`
    return `Your bid must be at least ${formatMoney(minimumBid)}.`
  }

  function reviewBid() {
    onNotice('')
    if (amount === '') {
      // A number field also reports '' for text it can't read, such as "25,000".
      const unreadable = input.current!.validity.badInput
      setError(unreadable ? 'Enter digits only, with no commas or symbols.' : 'Enter a bid amount.')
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
    closeConfirm('bid')
    setError(explain(result))
    if (result.type === 'bid') {
      setAmount('')
      onNotice(`Your bid of ${formatMoney(result.amount)} was placed.`)
    }
  }

  function confirmBuyNow() {
    // On success the auction is sold, so this form is removed and the panel says so.
    if (buyNow(vehicleId)) {
      onBought()
      return
    }
    closeConfirm('bid')
    setError('Buy now is no longer available. Nothing was purchased.')
  }

  return (
    <div className="space-y-4">
      {pending?.type === 'bid' && (
        <ConfirmStep
          title={`Place a bid of ${formatMoney(pending.amount)}?`}
          confirmLabel="Confirm bid"
          onConfirm={once(() => confirmBid(pending.amount))}
          onCancel={once(() => closeConfirm('bid'))}
        >
          You will be the high bidder. If you still are when the auction ends, and any reserve has been met, you win. No
          payment is taken.
        </ConfirmStep>
      )}

      {pending?.type === 'buy-now' && (
        <ConfirmStep
          title={`Buy now for ${formatMoney(pending.price)}?`}
          confirmLabel="Confirm purchase"
          isPurchase
          onConfirm={once(confirmBuyNow)}
          // Back to wherever it was opened from.
          onCancel={once(() => closeConfirm(pending.bidAmount === undefined ? 'buy-now' : 'bid'))}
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
              min={lowestAmount}
              step={1}
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                setError('')
              }}
              aria-invalid={error !== ''}
              aria-describedby="bid-help bid-error"
              className="h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            />
            <p id="bid-help" className="text-sm text-slate-600">
              {onlyBuyNow
                ? `There is no room for another bid below the buy-now price. Entering ${formatMoney(lowestAmount)} or more buys the vehicle at that price.`
                : `Minimum bid ${formatMoney(minimumBid)}, in whole dollars.`}
            </p>
            <p id="bid-error" role="alert" className="text-sm font-medium text-red-700 empty:m-0">
              {error}
            </p>
            <button type="submit" className="h-12 w-full rounded-md bg-accent px-4 font-semibold text-white">
              Place bid
            </button>
          </form>

          {buyNowPrice !== null && (
            <div className="space-y-2 border-t border-slate-200 pt-4">
              <button
                ref={buyButton}
                type="button"
                onClick={once(() => {
                  onNotice('')
                  setError('')
                  setPending({ type: 'buy-now', price: buyNowPrice })
                })}
                className="h-12 w-full rounded-md bg-buy px-4 font-semibold text-white"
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
    </div>
  )
}
