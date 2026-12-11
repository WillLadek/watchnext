# WatchNext testing milestone
Run from the repository root with a recent Node.js LTS:
1. npm install
2. npm test -- --runInBand
3. npm run test:coverage

The locked dependency version is in package-lock.json. No generated dependencies are committed.

Serve the root with any local static HTTP server, for example:
python -m http.server 9421 --bind 127.0.0.1
Open http://127.0.0.1:9421/index.html for the tested app.
Open http://127.0.0.1:9421/tests/browser-checks.html for the 200-entry performance fixture.
The test page replaces data on that local test origin. Use a dedicated test origin.

Design mapping:
- src/watchlist-entry.js implements creation/validation for WatchlistEntry.
- src/watchlist.js implements Watchlist collection, saving, status changes, and queries.
- src/app.js is the browser integration layer; its branches are not included in the two-module Jest coverage claim.

The earlier isolated prototype used "type". This implementation uses "mediaType" to match the SRS and class diagram. Legacy records are not migrated; use a clean test origin.

Actual run evidence: evidence/jest-output.txt, evidence/jest-results.json,
evidence/coverage/coverage-summary.json, evidence/browser-performance.json,
and evidence/browser-keyboard.json.
Results: 21 Jest tests passed, two suites; all 20 browser timing trials passed
2 seconds (maximum 211.1 ms). Keyboard Add and Save status flows passed.
Real browser reload restored saved status separately. An entire browser restart
and a human accessibility audit were not performed.

AI assistance: the implementation, tests, worksheet, and execution were produced
with Codex assistance. Human-independent checking is not claimed.
