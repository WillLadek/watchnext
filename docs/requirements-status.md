# Final requirement mapping

The IDs below match the WatchNext SRS. Verification date: December 11, 2026.

| ID | Implemented behavior | Evidence |
| --- | --- | --- |
| REQ-1 | Add nonblank title with Movie or TV Show | Title unit tests; browser UC-1 |
| REQ-2 | Reject blank/whitespace title with error and no entry | TC-02/03; browser whitespace check |
| REQ-3 | Reject missing or unsupported type | TC-04/05; browser missing-type check |
| REQ-4 | New entries start Planned | TC-06; browser UC-1 |
| REQ-5 | Display saved title, type, status | Real list and browser UC-1 |
| REQ-6 | Change only the selected entry's valid status | Unit status/duplicate checks; browser duplicate check |
| REQ-7 | Cancel unconfirmed status change | Browser cancel check; selection resets without a write |
| REQ-8 | Reload restores all five entry fields | Unit round trips; browser reload checks |
| REQ-9 | Case-insensitive title substring; blank matches all | Unit query checks; browser search check |
| REQ-10 | All active filters apply together | Unit combined query; browser combined-filter check |
| REQ-11 | Clear search and filters restores full list | Unit clear check; browser Clear filters |
| REQ-12 | Replace rating with 1–5 or blank | Unit 1/5/3/null; browser 1/5/blank |
| REQ-13 | Reject invalid rating, keep saved value | Unit invalid-rating cases; browser 0/6/1.5/abc |
| REQ-14 | Replace text note without changing other fields | Unit isolation cases; browser multiline literal-text note |
| NFR-1 | 200-entry searches/filters within 2 seconds for 20 trials | Passed in Chrome-based test browser; max 220.9 ms. Repeat on presentation laptop if setup differs |
| NFR-2 | Keyboard-only UC-1 and UC-2 | Browser keyboard check passed; not a full accessibility audit |
| NFR-3 | Preserve 200 entries over 10 reloads and a normal restart | Ten reloads passed with all fields preserved; full browser restart remains unverified |

UC-1 is Add a Watchlist Entry. UC-2 is Change Viewing Status, including save and reload. The final app adds rating/note controls and explicit status cancellation to the earlier testing-milestone version.

## One feature, end to end

REQ-1 → UC-1 → WatchlistEntry → nonblank trimmed title plus valid media type → assignment's spec-driven creation prompt → `src/watchlist-entry.js` and `src/app.js` → TC-01/TC-06 and browser UC-1 → Add a one-character Movie and show Planned in the demo.

The earlier story-to-spec worksheet is the source of the prompt and its iterations. This mapping does not imply that the entire final app came from that single prompt.
