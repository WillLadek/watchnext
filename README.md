# WatchNext

**Author: Will Ladek · CS445 · Solo project**

WatchNext is a personal movie and television watchlist. Add titles, track whether they are Planned, Watching, or Completed, search and combine filters, and save a rating or note. The list stays in the same browser profile between visits.

## Run the app

With Node.js installed, open a terminal in this folder and run:

```sh
npm start
```

Open **http://localhost:8080**. Running the app does not require installing test dependencies. Keep the terminal open while using it. Press Ctrl+C when finished. Use the same address and port on later visits to find the same saved list.

On Windows, you can also double-click **Start-WatchNext.cmd**. It uses Node.js or Python if either is installed.

## Features

- Add a Movie or TV Show with a nonblank title. New entries start as Planned.
- Change one entry's status, save it, or cancel an unconfirmed change.
- Search titles without matching letter case. Combine title, type, and status filters.
- Clear the filters to see the full list again.
- Save or replace a whole-number rating from 1 to 5, or clear the rating.
- Reject invalid ratings while keeping the saved value.
- Save and edit multiline notes without changing other saved fields.
- Use the keyboard for both main use cases. Errors and save messages are announced to assistive technology.

Data is stored locally, without accounts or a server database. Clearing browser data removes the list. Lists do not sync across devices, browser profiles, or different addresses and ports. Streaming, recommendations, and outside movie databases are outside this release's SRS scope.

## Tests and evidence

```sh
npm ci
npm test -- --runInBand
npm run test:coverage
```

The final run passed **52 tests across 3 suites**. The measured two-module coverage is **100% lines and functions, 96.72% statements, and 90.16% branches**. This excludes the browser integration layer and stylesheet; it is not a claim that every app path was covered by Jest.

For browser checks, serve another copy on a separate port and open `/tests/acceptance.html`. The page temporarily replaces that origin's list with fixtures, then restores it. All **28 browser checks** passed: functional flows, rating boundaries, duplicate entries, combined filters, ten reloads of 200 entries, and 20 search/filter trials under two seconds. The slowest measured trial was **220.9 ms** in the Chrome-based test browser. A complete browser restart remains a separate manual check.

See [TESTING.md](TESTING.md) and [docs/requirements-status.md](docs/requirements-status.md) for the SRS mapping and exact limits. Evidence is in `evidence/final-*` and `evidence/coverage/coverage-summary.json`.

## Design

`index.html` and `src/styles.css` present the interface. `src/app.js` connects the controls to local browser storage. `src/watchlist-entry.js` validates and creates entries; `src/watchlist.js` handles the saved collection, status, ratings, notes, and queries. Storage writes succeed before a change is committed in memory. Search reuses existing entry elements, and rating/note controls are created when opened to keep a 200-entry list responsive.

The implementation and tests were developed with Codex assistance. Automated results are recorded separately from human review; the repository does not claim that a human-only baseline or full manual accessibility audit was completed.
