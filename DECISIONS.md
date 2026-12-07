# Decisions

Working log for the build. Feeds the README and walkthrough prep. The full spec and ordered steps are in [PLAN.md](PLAN.md).

Accepted 2026-12-07.

## Stack and audience

- React, Vite, TypeScript, Tailwind, React Router, Vitest. No backend; state in `localStorage`.
- Audience is **direct-to-consumer**. This is our assumption: the challenge doesn't say who the buyer is.
- Clean marketplace look: light theme, photo card grid, one accent colour, status badges. Chosen over a dense dealer table and a dark theme.
- Plain-language help for reserve, buy-now, and condition grade.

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

- The amount is never displayed: "Has reserve" (no bids yet), "Reserve met", "Reserve not met" or "No reserve".
- "Has reserve" replaces "Reserve not met" when there are no bids, which read like a failure, even before bidding had opened.
- Bids below the reserve are accepted.
- Ended with the buyer as high bidder: "You won" if the reserve was met or there is none, otherwise "Reserve not met".
- Limitation: the reserve is visible in client-side data. A real platform would check it on the server.

Should the status be shown at all? We show it, for these reasons and with these costs:
- The buyer knows whether leading would mean a sale, instead of finding out at the end.
- "Reserve met" can encourage competition, but "not met" may put some buyers off.
- A buyer can find the reserve roughly by bidding until the status changes. Each try is a real bid, and the confirm step does not preview the result.
- Other options: say only that a reserve exists, or show nothing until the auction ends.

This is likely a configuration decision on the auctioneer's side, set per marketplace, sale or auction and sent by the server. The app does not offer it.

## Buy-now

- Included in full, with a confirm step and a "Sold to you" state. No checkout.
- Offered on live auctions while the current bid is below the buy-now price.
- A bid at or above that price becomes a purchase at the buy-now price, even if the minimum bid (current bid + $500) is higher than that price.
- Completes the sale even if the reserve is higher.

## Trust and data quality

- Salvage and rebuilt titles get a prominent warning on cards and detail. On cards it is a badge over the top right of the photo, matching the status badge; on the detail page it is a full-width notice.
- The warning is just "Salvage title" or "Rebuilt title", with no explanation, to keep it simple.
- `title_status` is the source of truth for a vehicle's title.
- Source data is shown as written: the app never hides or rewrites it.
- **Data conflict, flagged:** 4 condition reports end with "Salvage title." while `title_status` says otherwise: lots A-0038 and B-0005 (rebuilt), C-0002 and D-0017 (clean). Both are shown, with no conflict notice, and the buyer uses their own judgment.
- Validating this belongs where the listing is created, not in the front end. A real platform should reject or verify conflicting records there.
- Photos are external placeholders: show a fallback image if one fails.

## Inventory

- Search matches every word against year, make, model, trim, VIN and lot.
- Search, filters and sort live in the URL. Changes replace the history entry, so typing doesn’t fill up Back.
- Default sort is ending soonest: open auctions by end time, then ended ones, most recent first.
- Which cards show, and their order, stay fixed while time passes (`src/pages/useStableResults.ts`). They are worked out again on a search, filter or sort change, a bid or purchase, or when the page is opened again. Countdowns and statuses stay current. Trade-off: an auction that ends can stay near the top, or in a "Live" filter, until then.
- Status, make, trim, body style, fuel type, transmission, drivetrain, province and title are multi-select: any selected value matches, and different filters combine.
- Multi-select is a list of checkboxes that opens in place, so a scrolling filter panel can't clip it. The native `<select multiple>` needs Ctrl-click on desktop, and a UI library was not worth a dependency.
- Trim options narrow to the selected makes, because there are 79 trims.
- Filter choices and slider ranges are built once at app start (`src/data/catalog.ts`), since the dataset never changes. In production a backend and vehicle catalog database would supply them.
- Price, year, odometer and condition grade are two-handle sliders. Ends are included. Search still matches the year too.
- The price slider moves in $500 steps. Its range comes from the starting data; a handle left at the end means no limit, so later higher bids still show.
- The slider is two native range inputs stacked, so keyboard and touch work without a library. Only the handles respond, not a click on the track.
- A slider saves to the URL 200ms after the handle stops, because browsers limit how often the URL can change.
- Odometer moves in 5,000 km steps.
- Price filters on what the card shows: the current bid, or the starting bid. Not the buy-now price.
- "Buy now available" means it can be bought right now: live, with the bid below the buy-now price. Upcoming vehicles with a buy-now price are not included.
- Price sorts both ways, on the current bid or the starting bid. Year is newest first, odometer lowest first, condition best first.
- Cards also show the reserve status.
- From 640px wide, sort sits to the right of the search box. On phones it sits beside the filter button with its label hidden, so search gets the full width.
- From 1024px wide, filters are a sidebar on the left. Below that, they are behind a Show/Hide button.
- Search and sort stay at the top while scrolling, with the sidebar or the filter button.
- Router transitions are off (`useTransitions={false}`): with them on, the search box cursor jumped to the end.
- Results are virtualized with `@tanstack/react-virtual`: only rows near the screen are rendered. A library, because variable card heights and a responsive grid are fiddly to do by hand.
- **Scope:** virtualization here is a client-side rendering optimization only. It keeps the page light by limiting what is drawn, in both scroll directions. All data is still loaded, filtered and sorted in the browser.
- With a real dataset the strategy would change to fit the data: likely windowing the data itself in both directions (fetching ahead and dropping what is far behind), not just the rendered rows.
- Real pagination from a backend, with server-side search, filtering and sorting, is an option if it makes sense for the product.
- Trade-off: the browser's find-in-page only sees rendered cards. Search covers it.
- Live cards have Bid and, where allowed, Buy now buttons.
- Cut: code splitting. The bundled vehicle data puts the build just over Vite’s 500 kB warning.
- The 24-hour schedule reset is checked on page load, not while a tab stays open.

## Detail page

- Small screens stack photos, auction panel, then details. From 1024px the auction panel is a sticky column on the right.
- The whole card opens the vehicle. The link is on the name and stretched over the card, so the Bid and Buy now buttons stay separate.
- "Back to inventory" goes back in history when the buyer came from the list, keeping filters and scroll position. On a direct visit it links to the list.
- Upcoming auctions show the buy-now price on cards and detail, so buyers can plan, but no button until the auction is live. Ended auctions, and live ones where bidding has reached the price, don't show it.
- The grade help only says the scale is out of 5 and higher is better. The data doesn't say how it is graded.

## Bidding and buy-now behaviour

- Card buttons open the vehicle page rather than acting from the list, so the buyer sees condition and title warnings first, and there is only one bidding form. Bid focuses the amount field; Buy now opens its confirm step.
- The confirm step replaces the form in the auction panel, not a pop-up. Focus moves to it, not to its button, so a repeated Enter can't confirm.
- Confirm text does not say whether the amount would meet the reserve, so the reserve can't be probed without bidding.
- The bid or purchase is checked again on confirm, against the current time and bids.
- The source data is never changed: saved bids and purchases are applied on top of it (`src/domain/activity.ts`).
- Saved activity records which schedule it belongs to, so a schedule reset discards it.
- Other open tabs pick up changes through the browser's `storage` event. If another tab starts a new schedule, older tabs reload, so they can't save over its bids.
- A sold vehicle shows and sorts by its purchase price, and drops the reserve status.
- If an auction ends while the confirm step is open, the panel switches to the ended state and nothing is placed.
- The auction panel's buttons share one 500ms debounce (`src/components/clickDebounce.ts`; it keeps state, so it is not in `src/domain/`). Found in testing: double-clicking "Place bid" could place the bid, because the second click landed on "Confirm bid". Debouncing each button separately would not stop that.
- Saved data is checked when read. Unreadable or wrongly shaped activity is ignored, and a bad saved time (not a number, or in the future) starts a new schedule. Hand-written checks, not Zod: one small shape did not justify a dependency.
- Bid amounts are checked by `evaluateBid`, not Zod or a form library: it is one number field, and the rules stay in one tested place.
- The debounce stops accidental repeats only. A second click after 500ms counts; the recheck on confirm still refuses the same bid or purchase twice.
- Cut: a browser that blocks storage altogether, or has none left, is not handled.
- Cut: no way to retract a bid or undo a purchase.
- A "Your bids" checkbox in the filters shows every vehicle the buyer has bid on or bought, whatever its status, and combines with the other filters. A filter, not a separate page. It empties when the demo schedule resets.
- Cut: no upper limit on a bid. The confirm step shows the amount.

## Polish and mobile check

- Checked in a desktop browser sized to 320px, 375px and 1280px, with no console errors or warnings. Not tried with a screen reader. A real phone was tried later (see "Not yet verified").
- The grid keeps its measured row heights while a vehicle page is open. Without them, Back landed a few hundred pixels from where the buyer was.
- A card button's "bid" or "buy now" request is forgotten once acted on, so a refresh doesn't reopen the confirm step.
- Unknown addresses show "Page not found". The tab is named after the vehicle being viewed.
- Long filter names wrap, mid-word if need be, in the narrowest columns.
- Cut: on a phone held sideways, the search and sort bar that stays at the top takes much of the screen.

## Code review follow-up

- Status and error messages stay rendered when empty, so screen readers can announce them. Not checked with a real screen reader.
- After Cancel or Confirm, keyboard focus returns to the form, or moves to "Sold to you".
- Within $500 of the buy-now price, the form says that only an amount reaching that price is accepted.
- Left: if an auction ends in the same moment the buyer confirms, there may be no message that nothing was placed. The panel shows the ended state and the amount that counted.
- Left: after a bid or purchase above the dataset's highest price, the price slider's top label understates what is listed. A handle at the end still means no limit.

## Second code review

- `engines` in `package.json` now matches what the dependencies need: Node 22.22+, 24, or 26+.
- Text the bid field can't read, such as "25,000" in some browsers, gets its own message.
- Specification and seller values wrap between words, breaking a word only if it doesn't fit.
- Fixed: when an auction ended, the grid reordered and keyboard focus on a card could be lost. The card order is now held still (see Inventory). Rejected: restructuring the virtualized grid, and putting focus back after each re-sort.
- Known limitation, not tested: if keyboard focus is on a card's Bid or Buy now button when that auction ends, the button disappears and focus is lost.
- Known limitation, not tested in Safari: search updates the URL on every keystroke, and Safari limits how often that can happen. A held key might hit the limit.

## UI refinements

- From 1024px wide, search and sort line up with the first filter box: extra space above them in place of a visible label, and the same 44px height.
- "Live" badges have a slow pulsing ring, to draw the eye. It is off when the device asks for reduced motion. The badge stays the darker green so its white text is readable.
- Buy now buttons, including "Confirm purchase", are solid green, replacing the outline. This adds a second colour to the single accent, used for buying only. Trade-off: on a card it competes with Bid for attention.
- A live countdown's style follows the time left: red with an hour or less, amber under 24 hours, and the plain default from 24 hours. The urgent ones are larger, bold and on a tinted background. The words carry the time, so nothing depends on colour alone.
- The buyer's standing is a tinted box on the vehicle page and a label on cards: green, or amber if they led and the reserve was not met. "Your bid was placed" now shows in that box, near the price, instead of below Buy now.
- The bid field has no up and down arrows: they stepped by $1, which is no use with a $500 increment.

## Card photos on phones

- Below 640px wide, a card's photos can be swiped through, with a "2 / 6" counter. Tapping one still opens the vehicle. Wider screens show the first photo only.
- Native scrolling with scroll snapping, not a carousel library or touch handlers.
- Cut: no arrow buttons, and a card goes back to its first photo after scrolling far away, because off-screen cards are not kept. The vehicle page has all the photos.

## Docker (optional)

An extra way to run the app, so a clone behaves the same on any machine with Docker. `npm` stays the main way.

```sh
docker build -t the-block .
docker run --rm -p 8080:8080 the-block
```

Then open http://localhost:8080.

- Two stages: Node builds the app, and only the built files go into an nginx image that does not run as root.
- nginx, not `vite preview`, which is meant for local checking rather than serving.
- Unknown paths return `index.html`, so a direct visit or refresh on a vehicle page works.
- Image tags fix the Node major and nginx minor version, so patch updates still arrive. npm packages are fixed by the lockfile (`npm ci`).
- Cut: Compose and Kubernetes files. There is one container and no backend.
- Checked from a clean copy of the repo's files: image build, responses, and a list and vehicle page in Chromium.

## How it was built

For the walkthrough.

- Claude Code, one plan step per prompt (see [PLAN.md](PLAN.md)), with the diff reviewed and committed after each.
- Checks: unit tests, type-check, lint, and scripted browser runs through the Playwright plugin.
- Two `/code-review medium` passes; what was fixed and what was left is listed above.
- Asking whether buttons were debounced led to a real bug that the first browser checks had missed: a double-click could place a bid.
- Be ready to explain: the virtualized grid, `useStableResults` and the click debounce.

## Time spent

About 3h 37m from the first commit (11:23) to 15:30 on 2026-12-07, less a 30-minute lunch. The core app was done at 14:34, after about 2h 41m; Docker, the README, visual refinements and configuration notes came after. This excludes any planning before the first commit.

## Not yet verified

- A screen reader.
- Safari and Firefox: scripted browser checks used Chromium only.

Since verified: tried by hand on a real phone on 2026-12-07; it looked and worked as expected.

## README

- `README.md` is the submission. The original brief is copied to [docs/CHALLENGE.md](docs/CHALLENGE.md), changing only its relative links.
- The README says `npm ci`, so everyone gets the versions in the lockfile.

## Before submitting

- Done: pushed, and a clone from GitHub, made without credentials, was installed, tested, built and run, with and without Docker.

## Revisit if time allows

- Tiered bid increments.
- Market configuration, so the app works for US data (below).
- Other configuration (below).
- Pipelines and PR gating: lint, tests and build on every pull request, required to pass, with review, before merging.
- A backend to hold the data and run sensitive operations, including bids, purchases and the reserve.
- What any real marketplace needs: user accounts, authentication, payment processing and checkout.
- Icons from a library, preferably Font Awesome (a personal preference), to add depth to listings and make details quicker to scan. Icons would sit alongside the text, not replace it.

## Market configuration (considered, not built)

The data is Canadian, and the app assumes it: `en-CA` and `CAD`, kilometres, "Province", a $500 increment and slider step, a 5,000 km odometer step and three title statuses.

With more time:
- One definition per market: locale, currency, distance unit, region label, bid increment, slider steps and data source.
- Neutral field names inside the app (`odometer`, `region`), mapped in `src/data/`. Source files stay untouched.
- No currency or unit conversion: each market's data arrives in its own.
- The market chosen at build time, defaulting to Canada, with saved bids kept separate per market.
- Also needed for a real US launch: further title types, and tax and fee rules.

## Other configuration (considered, not built)

No configuration system: nothing needs to change today, and unused settings make the code harder to explain. Who would change a value decides where it belongs.

- **Auction rules are data, not app configuration:** duration, bid increment, buy-now behaviour, and reserve behaviour, including what buyers are told about it. The server would send them with each auction, and `getMinimumBid` would read the increment from it instead of `BID_INCREMENT`.
- **Product choices** would be operator settings or feature flags: countdown thresholds, default sort, whether buy now is offered.
- **Branding** would have one definition: the name is repeated in the header, tab titles and `index.html`. Colours are already central in `src/index.css`.
- **Not configuration:** the demo's schedule windows and 24-hour reset go away with real auction times. Debounce, clock tick and grid tuning stay as constants beside their code.
