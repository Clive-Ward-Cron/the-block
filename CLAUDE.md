# The Block

Buyer side of a vehicle auction, built for a 3-4 hour coding challenge. See `docs/CHALLENGE.md` for the brief, `README.md` for how to run it, `PLAN.md` for the spec and ordered steps, and `DECISIONS.md` for the reasoning.

## Stack

React, TypeScript, Vite, Tailwind (v4, via the Vite plugin), React Router (`react-router`), Vitest. No backend; state lives in `localStorage`.

## Commands

- `npm run dev`: dev server
- `npm test`: unit tests
- `npm run build`: type-check and production build
- `npm run lint`: oxlint

## Layout

- `src/domain/`: pure functions and types, with tests. Pass `now` in; don't read the clock inside.
- `src/data/`: loads `data/vehicles.json`.
- `src/state/`: one store for bids and purchases.
- `src/pages/`, `src/components/`: UI.

## Rules

- Do only the plan step that was asked for.
- Never modify `data/vehicles.json`.
- Never display the `reserve_price` amount.
- The author must be able to explain every line, so prefer simple code over clever code.
- Add new choices and cuts to `DECISIONS.md`.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `type(optional scope): description`, for example `feat(bidding): add confirm step`. Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `style`, `chore`. Mark breaking changes with `!` or a `BREAKING CHANGE:` footer.
