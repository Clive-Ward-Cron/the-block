# The Block: build plan

## Context

OPENLANE coding challenge: the buyer side of a vehicle auction (browse and search, vehicle detail, bidding), usable on desktop and mobile, runnable from the README. Timebox 3-4 hours. Graded on product thinking, craft, code quality, judgment and workflow, then walked through live, so every part must be explainable. The repo currently holds only the data, generator and docs.

## Decisions

Confirmed
- React, Vite, TypeScript. No backend; state in `localStorage`.
- 48-hour auctions, scheduled by bid count (below). `data/vehicles.json` is not modified.
- Flat $500 bid increment. Tiers only if time remains.
- Tailwind, React Router, Vitest.
- Buy-now included in full.
- Clean marketplace look: light theme, photo card grid, one accent colour, status badges.
- Audience: direct-to-consumer. State this as an assumption in the README, since the challenge does not say who the buyer is.

### Consumer-facing copy and trust
- Plain-language help next to reserve, buy-now, and condition grade (out of 5).
- Confirm steps state the amount and what happens next, and that no payment is taken.
- Cards lead with price, status, condition grade and title warnings, because photos are placeholders.

## Spec

### Schedule
- `f` = position of `auction_start` between the dataset's earliest and latest values (0 to 1).
- Has bids: start falls in [now-72h, now]. No bids: [now-24h, now+144h]. `startsAt = from + f * (to - from)`.
- Expected: 75 live, 25 ended, 100 upcoming; no upcoming auction has bids.
- Save "now" in `localStorage`. After 24h, reset it and clear bids and purchases.
- Status is derived from the current time and re-checked on submit.

### Bidding
- Live auctions only. Upcoming shows starting bid and countdown; ended shows the outcome.
- Minimum: starting bid if no bids, else current bid + $500. Any whole-dollar amount at or above it.
- Confirm step, then current bid and bid count update in list and detail, and survive refresh.
- The buyer may raise their own bid. No competing bidders are simulated.
- Reserve amount is never shown: "Has reserve" (no bids yet), "Reserve met", "Reserve not met" or "No reserve".
- Ended with buyer as high bidder: "You won" if reserve met or none, otherwise "Reserve not met".

### Buy-now
- Offered on live auctions while the current bid is below `buy_now_price`. Confirm step, then "Sold to you" and bidding closes, regardless of reserve.
- A bid at or above the price becomes a buy-now at that price, stated in the confirm step.

### Inventory
- Search: year, make, model, trim, VIN, lot.
- Filters: status, make, trim, body style, fuel type, transmission, drivetrain, province, title status (all multi-select); price, year, odometer and condition sliders; buy now available; your bids. Sort: ending soonest, price, year, odometer, condition.
- Filters are a left sidebar on large screens and a show/hide panel on small ones. Search, sort and filters stay at the top while scrolling.
- Search and filters live in the URL, so Back keeps them. Empty state with "clear filters".

### Detail
- Photo gallery with fallback image, specs, condition grade and report, damage notes, dealership, location, bid panel.
- Salvage and rebuilt titles get a prominent warning on card and detail.
- `title_status` is the source of truth. Where the report says "Salvage title" but the field differs (4 vehicles), show the report as written, with no conflict notice. Checking listing data is not the front end's job; see `DECISIONS.md`.

## Non-goals
Auth, backend, payments, checkout, seller or dealer tools, proxy/auto-bidding, simulated rival bidders, watchlists, notifications, tiered or seller-set increments, native app, end-to-end test suite.

## Ordered steps (3.5h of build; planning uses the rest)

| # | Step | Min | Done when |
|---|---|---|---|
| 1 | Scaffold; add `CLAUDE.md` | 20 | `npm run dev` works; committed |
| 2 | Domain logic and tests | 30 | Schedule, status, minimum bid, reserve, buy-now tests pass |
| 3 | Inventory page | 45 | Search, filters, sort work at 375px and desktop |
| 4 | Detail page | 35 | All required fields shown |
| 5 | Bidding and buy-now | 45 | State updates in both views and survives refresh |
| 6 | Polish, mobile check, `/code-review medium` | 20 | No console errors; findings handled |
| 7 | README (from `SUBMISSION.md`), fresh-clone run | 15 | Clone, install, run works |

Commit after each step; `/clear` between steps.

Build buy-now after bidding works. If behind, cut in this order: province and title filters, multi-photo gallery, then reduce buy-now to display only.

## Step prompts

Accepted 2026-12-07. Run one at a time, review the diff, commit, then `/clear`.

1. "Read PLAN.md and DECISIONS.md. Do step 1 only: scaffold the app and add CLAUDE.md."
2. "Read PLAN.md. Do step 2 only: domain logic and its tests. No UI."
3. "Read PLAN.md. Do step 3 only: the inventory page. Check it at 375px and desktop."
4. "Read PLAN.md. Do step 4 only: the vehicle detail page, without bid actions."
5. "Read PLAN.md. Do step 5 only: bidding first, confirm it works, then buy-now."
6. "Read PLAN.md. Do step 6 only: polish and mobile check." Then run `/code-review medium`.
7. "Read PLAN.md and DECISIONS.md. Do step 7 only: write README.md from SUBMISSION.md, then verify a fresh clone runs."

## Files
- App at the repo root. Scaffold in an empty temporary folder and copy in, so `create-vite` cannot remove existing files.
- `src/domain/` (`schedule.ts`, `bidding.ts`, `types.ts`, tests): pure functions, `now` passed in.
- `src/data/` (loads `data/vehicles.json`), `src/state/` (one store for bids and purchases), `src/pages/`, `src/components/`.
- `.gitignore`: add `dist/`.
- `README.md`: replaced in step 7. Include assumptions (schedule, $500 increment, client-visible reserve).

## Verification
- `npm test` and `npm run build` pass.
- In the browser, at 375px and desktop: search, open a vehicle, place a too-low bid (rejected), a valid bid (updates both views), refresh (persists), use buy-now, view upcoming and ended auctions.
- Fresh clone into the scratchpad: `npm install`, `npm run dev`, following only the README.
