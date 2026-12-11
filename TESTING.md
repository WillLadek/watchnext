# WatchNext final testing

## Run

Use Node.js with npm. From the repository root:

```sh
npm ci
npm test -- --runInBand
npm run test:coverage
npm start
```

The app opens at http://localhost:8080. A separate port must be used for browser fixtures, so tests do not share the normal app's storage. For example, in PowerShell use `$env:PORT=8081` followed by `node server.js`, then open http://localhost:8081/tests/acceptance.html. The acceptance page saves the original list, runs its fixtures, and restores the original list in its final step. Do not close it during a run.

## Actual final results — December 11, 2026

- 52 Jest tests passed in 3 suites. Full per-case results: `evidence/final-test-case-results.json`.
- Two-module coverage: 100% lines, 100% functions, 96.72% statements, 90.16% branches. See `evidence/coverage/coverage-summary.json`.
- All 28 browser acceptance checks passed. See `evidence/final-browser-acceptance.json`.
- Performance: 200 entries, 20 queries, 2,000 ms limit per trial; max 220.9 ms, mean 43.775 ms. The Chrome-based browser measured from query-handler start through the first animation-frame callback after the real DOM update. This is not a full-paint or network benchmark.
- Reliability: 200 entries retained every saved field across 10 actual frame/page reloads. This does not prove a complete browser restart. That part of NFR-3 is unverified.
- Keyboard: UC-1 Add and UC-2 Save status completed with keyboard input. Reload persistence was checked separately using browser navigation. See `evidence/final-keyboard.json`. This is not a human accessibility audit.

Earlier `jest-*`, `browser-performance.json`, and `browser-keyboard.json` files are historical testing-milestone evidence for the smaller app. They must not be presented as new measurements for the final interface.

## Regression found and fixed

The first full browser run after adding rating/note controls passed the functional checks and ten reloads but failed the two-second performance requirement. That failed result is kept in `evidence/final-browser-before-optimization.json`. The UI was rebuilding every entry and all editing controls on each search. It now reuses entry elements for queries and creates rating/note controls when opened. The rerun passed all 20 timing trials. This is an observed failure and repair, not a claimed human discovery.

Another fix removed value-based lookup for duplicate titles. Queries now return the collection index with each entry, so saving the second identical entry updates the second entry. Both unit and browser checks cover that behavior.

## Coverage scope

Jest collects coverage for `src/watchlist-entry.js` and `src/watchlist.js` only. `src/app.js`, `server.js`, HTML, CSS, keyboard input, and actual browser storage are outside that Jest percentage. The browser acceptance page checks integration through the real app. It uses programmatic form actions, so the separate keyboard check is still needed.

Unit checks include title boundaries, valid/invalid types, defaults, duplicate entries, status changes, unchanged status, rating boundaries and invalid input, note isolation, stored-data validation, failed writes, copy isolation, and combined queries. Storage-failure unit checks use a store that throws before committing the change.

## Remaining manual check for NFR-3

On the actual presentation laptop in Chrome, run the 200-entry fixture, save a reference copy of all five fields, close Chrome normally, reopen the same profile and the same address/port, and compare the complete list with the reference. Record the outcome rather than calling this passed in advance. Do not clear browser data, use a private window, or switch the app's address or port.

AI assistance was used for the implementation, test code, and automated checks. Human review and human-only modeling evidence are not inferred from automation.
