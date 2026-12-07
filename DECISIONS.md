# Decisions

Working log for the build. Feeds the README and walkthrough prep. The full spec and ordered steps are in [PLAN.md](PLAN.md).

Accepted 2026-12-07.

## Stack and audience

- React, Vite, TypeScript, Tailwind, React Router, Vitest. No backend; state in `localStorage`.
- Audience is **direct-to-consumer**. This is our assumption: the challenge doesn't say who the buyer is.
- Clean marketplace look: light theme, photo card grid, one accent colour, status badges. Chosen over a dense dealer table and a dark theme.
- Plain-language help for reserve, buy-now, condition grade and salvage/rebuilt titles.

## Commit convention

- Commits follow the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) spec.
- Reason: a consistent, machine-readable history lets future development generate changelogs, release notes and the like automatically.
- No changelog tooling or commit linting is set up in this prototype.

## Claude Code tooling

Configured in `.claude/settings.json`.

- **Playwright plugin:** browser checks at 375px and desktop, including console errors. Not an end-to-end test suite, which stays a non-goal.
- **Deny rule** on edits to `data/vehicles.json`. It doesn't cover every shell write, so check `git status` before committing.

## Auction schedule

The dataset's `auction_start` values run from 2026-03-31 to 2026-04-06, so they are all in the past. It also has no end time. We schedule in the app and leave `data/vehicles.json` untouched.

- Auctions last **48 hours**.
- `f` is the position of `auction_start` between the dataset's earliest and latest values (0 to 1).
- Vehicles with bids start between 72 hours ago and now. Vehicles without bids start between 24 hours ago and 144 hours from now.
- Result: 75 live, 25 ended, 100 upcoming, and no upcoming auction has bids.
- "Now" is saved in `localStorage` so countdowns survive refresh. After 24 hours it resets, clearing bids and purchases.
- Status is derived from the current time and checked again on submit.
- `auction_start` has no time zone, so it is read as UTC to give every browser the same schedule.
- A purchased vehicle has its own "sold" status, which overrides the time-based one.

Rejected:
- **One offset for all vehicles:** left 59 upcoming auctions with existing bids.
- **Regenerating the data:** the generator picks bids independently of start times, and fixed dates go stale again.
- **Pre-bids:** not needed with this schedule.

Trade-off: original order is kept within each group, not between them.

## Bidding

- Live auctions only.
- Minimum is the starting bid if there are no bids, otherwise current bid + **$500**. Any whole-dollar amount at or above it is accepted.
- $500 matches the data's price rounding. In production the seller or auction rules would set it.
- Confirm step before a bid is placed.
- The buyer may raise their own bid. No rival bidders are simulated.

## Reserve

- The amount is never displayed: "Reserve met", "Reserve not met" or "No reserve".
- Bids below the reserve are accepted.
- Ended with the buyer as high bidder: "You won" if the reserve was met or there is none, otherwise "Reserve not met".
- Limitation: the reserve is visible in client-side data. A real platform would check it on the server.

## Buy-now

- Included in full, with a confirm step and a "Sold to you" state. No checkout.
- Offered on live auctions while the current bid is below the buy-now price.
- A bid at or above that price becomes a purchase at the buy-now price, even if the minimum bid (current bid + $500) is higher than that price.
- Completes the sale even if the reserve is higher.

## Trust and data quality

- Salvage and rebuilt titles get a prominent warning on cards and detail.
- 4 condition reports say "Salvage title" while `title_status` differs: show a "verify before bidding" notice.
- Photos are external placeholders: show a fallback image if one fails.

## Revisit if time allows

- Tiered bid increments.

## README note (draft)

> Auction times are rescheduled relative to first load so the demo has live, upcoming and ended auctions. Auctions last 48 hours. The schedule resets after 24 hours, which also clears your bids and purchases.
