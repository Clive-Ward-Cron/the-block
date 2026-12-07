# The Block

The buyer side of a vehicle auction: browse and search 200 vehicles, inspect one, and bid on it or buy it now.

This is my submission for OPENLANE's coding challenge. The original brief is in [docs/CHALLENGE.md](docs/CHALLENGE.md).

## How to run

You need Node 22.22+, 24, or 26+ and npm.

```sh
git clone https://github.com/Clive-Ward-Cron/the-block.git
cd the-block
npm ci
npm run dev
```

Open the address Vite prints, normally http://localhost:5173.

No environment variables, database or backend are needed. Vehicle photos are external placeholders, so they need a network connection; a fallback image shows if one fails.

### With Docker (optional)

If you would rather not install Node, with Docker running:

```sh
docker build -t the-block .
docker run --rm -p 8080:8080 the-block
```

Then open http://localhost:8080. This serves the production build.

### Other commands

| Command | What it does |
|---|---|
| `npm test` | Unit tests |
| `npm run lint` | Lint with oxlint |
| `npm run build` | Type-check and production build |
| `npm run preview` | Serve the production build locally |

The build warns that one chunk is over 500 kB. That is the bundled vehicle data; see [What I'd do with more time](#what-id-do-with-more-time).

### Trying it out

- Auction times are rescheduled relative to your first visit, so there are live, upcoming and ended auctions. Auctions last 48 hours.
- The schedule resets after 24 hours, which also clears your bids and purchases.
- To bid, filter by the "Live" status, open a vehicle and enter at least the minimum shown.

## What I built

- **Inventory:** search by year, make, model, trim, VIN or lot; filters, including "Your bids" for what you have bid on or bought; sorting. Search, filters and sort are kept in the URL.
- **On phones:** swipe through a vehicle's photos on its card.
- **Vehicle page:** photos, specs, condition grade and report, damage notes, dealership, location and the auction panel.
- **Bidding:** a confirm step, then the current bid and bid count update in the list and on the vehicle page, and survive a refresh.
- **Buy now:** offered while bidding is below the buy-now price, with its own confirm step.
- **Trust:** salvage and rebuilt titles are flagged on cards and vehicle pages, with plain-language help for reserve, buy-now and grade.

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Virtual
- **Backend:** none
- **Database:** none; bids and purchases are kept in `localStorage`
- **Tests and checks:** Vitest, oxlint

| Folder | Contents |
|---|---|
| `src/domain/` | Auction rules as pure functions, with tests. The current time is passed in. |
| `src/data/` | Loads `data/vehicles.json` |
| `src/state/` | One store for bids and purchases |
| `src/pages/`, `src/components/` | UI |

## Assumptions and scope

- **Audience:** the brief does not say who the buyer is. I assumed a consumer, not a dealer, which led to a photo card grid and plain-language help.
- **Bidding:** live auctions only. The minimum is the starting bid, then the current bid plus $500. Any whole-dollar amount from there is accepted.
- **Reserve:** the amount is never displayed. The buyer sees "Has reserve" before any bid, then whether it is met, so they know if leading would mean a sale. Bids below it are accepted. What to reveal is likely the auctioneer's choice: see [DECISIONS.md](DECISIONS.md#reserve).
- **Buy now:** completes the sale even if the reserve is higher. A bid at or above the buy-now price becomes a purchase at that price.
- **No rivals:** other bidders are not simulated.
- **Left out:** accounts, backend, payments, checkout, seller tools, proxy bidding, watchlists, notifications and end-to-end tests.

## Notable decisions

The full log, including what I rejected, is in [DECISIONS.md](DECISIONS.md). The plan I built from is in [PLAN.md](PLAN.md).

- **Schedule in the app, not in the data.** The dataset's start times are all in the past and have no end time. The app places auctions around "now", giving vehicles with bids earlier starts, so no upcoming auction has bids. `data/vehicles.json` is never modified.
- **Rules apart from the UI.** Bidding, status and filtering are pure functions that take the time as an argument, so they are easy to test.
- **Check again on confirm.** An auction can end, or the price can change, while the confirm step is open.
- **Guard against double-clicks.** Testing showed that a double-click on "Place bid" could land on "Confirm bid" and place the bid. The auction panel's buttons now share one short debounce.
- **Hold the list still.** Cards keep their order while time passes, so they don't move under the buyer. The trade-off is that an ended auction can stay in place until the next search, filter or visit.
- **Virtualized results.** Only cards near the screen are rendered. All data is still loaded and filtered in the browser.
- **Show source data as written.** Four condition reports say "Salvage title." while `title_status` says otherwise. The warning badge follows `title_status` and the report is shown unchanged. That conflict should be caught where listings are created.

### Known limitations

- The reserve amount is in the data sent to the browser. A real platform would keep it on the server.
- Bids are checked only in the browser and saved only there.
- A browser that blocks storage, or has none left, is not handled.
- A bid has no upper limit and cannot be retracted. The confirm step shows the amount.

## Testing

- **Unit tests** (`npm test`): schedule and status, minimum bid, reserve, buy now, saved activity, search, filter and sort, formatting and the click debounce. There are no component tests.
- **Browser checks:** scripted with Playwright in Chromium at 320px, 375px and desktop widths. These are not part of the repo.
- **Real phone:** tried by hand, where it looked and worked as expected.
- **Not tested:** a screen reader. The scripted checks did not cover Safari or Firefox.

## How I used AI

I built this with Claude Code. I agreed a plan first, then ran one step at a time, reviewing and committing each. I checked its work with unit tests, type-checking, lint, browser runs and two code review passes. Questioning the results mattered: asking whether the buttons were debounced exposed the double-click bug that the first browser checks had missed.

## Time spent

About 3 hours 30 minutes, excluding planning beforehand. The core app took about 2 hours 40 minutes, ordered so the essentials came first: rules, inventory, vehicle page, then bidding and buy now. Docker, this README and visual refinements came after.

## What I'd do with more time

- **Support for US and other markets:** locale, currency, distance unit, province or state, bid increment and data source are now fixed to the Canadian data. I would make them one configuration per market.
- **Auction rules as data:** duration, bid increment, buy-now rules and what buyers see about the reserve would come with each auction from the server, not from constants in the app, because sellers and sale types differ.
- **A backend** to hold the data and run sensitive operations: validate and order bids there, handle two buyers bidding at once, keep the reserve private and push price updates to other buyers.
- **User accounts and payments,** with the rest of what a real marketplace needs, such as authentication and checkout.
- **Pipelines and PR gating:** lint, tests and build run on every pull request, and must pass, with review, before merging.
- **Server-side search and paging,** instead of bundling every vehicle into the app. This would also fix the build's size warning.
- **Integration tests** of the bid flow through the UI.
- **Icons:** I would add an icon library, my preference being Font Awesome, to give listings more depth and make details such as location, odometer and time left quicker to scan.
- **Accessibility and device testing:** a screen reader, more phones, Safari and Firefox.
- **Buyer features:** tiered bid increments, a watchlist and outbid notifications.
