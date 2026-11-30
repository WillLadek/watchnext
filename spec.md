# WatchNext Feature Specification

## UC-1 Add a Watchlist Entry

Author: Will Ladek. Status: AI-checked draft; independent human verification not recorded.

Manual entry only. Steps 5-9 from the Story to Spec worksheet. New choices are proposed refinements, not approved SRS changes. The Canvas SwipeFolio spec example was not available for comparison.

## Steps 5-6 Rules and examples

### R1

Title must be a string. Trim outer whitespace; reject trimmed length 0, accept length 1 or more. Keep internal spaces and case. No app-level upper limit is added.

Examples: "" -> error; "A" -> accepted; " A " -> A; "Dune  Part Two" -> double internal space kept.

Boundary: 0 and 1 characters after trim.

### R2

Type must be exactly Movie or TV Show. Check title before type; show one error at a time.

Examples: A/Movie -> accepted; A/TV Show -> accepted; A/movie -> type error; empty title and type -> title error.

Boundary: Both allowed values and values outside the set.

### R3

Create a separate entry; append it with status Planned, rating null, and note "". A matching title does not update an old entry.

Examples: Empty list + A -> 1 entry; Dune/Watching + Dune/Movie -> 2 entries, original unchanged.

Boundary: Empty list and duplicate.

### R4

Invalid input or Cancel creates no entry and makes no save request. Cancel closes the form without an error.

Examples: [] + Cancel -> []; [Dune] + blank title -> unchanged; [Dune] + Cancel -> unchanged.

Boundary: Empty and nonempty lists.

### R5

Use exact errors: Enter a title. / Choose Movie or TV Show. / Could not save. Try again. Keep form values on errors. Failed saving leaves the list unchanged.

Examples: Blank title -> title error; missing type -> type error; save=false -> save error and no new entry.

Boundary: Blank fields and save failure.

### R6

Save before adding to the displayed list. Reopen in the same browser profile with uncleared data to restore all fields without adding a duplicate.

Examples: 0 entries -> save A -> reopen -> 1 A/Planned; Dune/Watching -> reopen -> Dune/Watching.

Boundary: Zero and one saved entry.

### R7

Add and keyboard submit use the same rules. Reject non-string titles rather than coercing them. Accounts, remote search, and capacity limits are outside this feature.

Examples: Add A/Movie and keyboard submit -> same result; null -> title error; 123 -> title error.

Boundary: Invalid input types and valid string.

### R8

On startup, no saved list means an empty watchlist. If reading or parsing the saved list fails, show "Could not load your watchlist. Reload to try again.", block adding, and do not overwrite saved data. This feature does not attempt migration or automatic repair.

Examples: missing storage key -> empty list, Add enabled; unreadable saved data -> startup error, Add disabled, no write.

Boundary: missing versus unreadable saved data.

### R9

The Add form starts closed. Opening it creates a blank title and an unselected media type with no error. Successful saving closes the form and clears the draft. Cancel also closes and clears it; reopening starts blank. Validation or saving errors retain the draft instead.

Examples: open -> title "", type ""; successful A/Movie save -> form closed, list gains one; Cancel then reopen -> blank fields; failed save -> form remains open with A/Movie.

Boundary: success/cancel resets versus failure retains input.

### R10

Use JavaScript String.prototype.trim() to define outer whitespace. Validate only on submission; an error remains while fields are edited until the next submit or Cancel. Ignore submissions while the form is closed, without saving or changing entries.

Examples: a title consisting of a tab and newline -> title error; editing an erroneous draft -> prior error stays until resubmit; submit while closed -> unchanged list and no storage call.

Boundary: open versus closed form; whitespace-only versus a nonblank title.

### R11

Loaded JSON must be an array; a parsed non-array follows the R8 startup-error path. Version 1 accepts an array without per-record validation or migration and expects data produced by its own saving layer. Cross-tab synchronization and conflict resolution are out of scope; acceptance checks use one active app instance in one browser profile.

Examples: stored [] -> valid empty list; stored {} -> startup error and no overwrite; an existing valid array -> restored unchanged. Two-tab concurrent editing is outside this feature's guarantee.

Boundary: array versus non-array saved data.

## Step 7 Acceptance Criteria

| ID | Given | When | Then | Trace |
|---|---|---|---|---|
| F1-AC1 | empty list; saving available | submit " A " as Movie | one A/Movie/Planned entry is saved and displayed, with rating null and note "". | REQ-1,4,5; UC-1 steps 3-5; R1-R3,R6 |
| F1-AC2 | list contains Dune; Movie selected | submit spaces-only title | Enter a title. is shown; form stays; list and saved data are unchanged. | REQ-2; UC-1 3a; R1,R4,R5 |
| F1-AC3 | list contains Dune; title is A | submit with no media type | Choose Movie or TV Show. is shown; form stays; no entry or save request is made. | REQ-3; UC-1 3b; R2,R4,R5 |
| F1-AC4 | Add form open over list containing Dune | select Cancel | form closes with no error; list and saved data stay unchanged. | UC-1 proposed 3c; R4 |
| F1-AC5 | A/Movie is valid; saving fails | submit the entry | Could not save. Try again. is shown; form values stay; no new entry is committed or displayed. | UC-1 proposed 4a; R5,R6 |

## Step 8 Pure Interface

- prepareEntry(rawTitle, mediaType) -> {ok:true, entry} or {ok:false, error}.
- finishAdd(entries, prepared, saveSucceeded) -> {ok, entries, error}.
- cancelAdd(entries) -> {ok:true, entries, error:null}.

Entry fields match WatchlistEntry: title, mediaType, status, rating, note. Inputs are not mutated. prepareEntry returns the first applicable error, otherwise an entry with normalized title, status Planned, rating null, and note empty string. finishAdd returns unchanged entries on invalid input or failed save, and appends once only when prepared.ok and saveSucceeded === true. Errors are Enter a title., Choose Movie or TV Show., and Could not save. Try again. Cancel returns unchanged entries and no error. An outer layer performs real saving, form handling, and rendering; invalid input and Cancel make no save request.

The initial same-session pure-function check passed 16 tests. A separate fresh-chat implementation passed 12 tests on the initial spec, 16 after R8-R9, and 20 after R10-R11. Browser events and storage were simulated; actual browser reopening and human verification are not claimed.

## Step 9 Boundary Tests

| AC ID | Input | Expected result |
|---|---|---|
| F1-AC2 | prepareEntry("","Movie") | Title error; length 0, below minimum. |
| F1-AC1 | prepareEntry("A","Movie") | Accept A; length 1, exactly minimum. |
| F1-AC1 | prepareEntry("Up","Movie") | Accept Up; length 2, above minimum. |
| F1-AC1 | prepareEntry("Dune","Movie") | Accept Dune; ordinary case. |
| F1-AC2 | prepareEntry("   ","Movie") | Title error; trimmed length 0. |
| F1-AC1 | prepareEntry(" A ","Movie") | Accept normalized title A; trimmed length 1. |

## Integration Checks Still Required

1. Add and keyboard submit use identical rules.
2. Exact errors are visible; entered values remain available for correction; Cancel closes the form.
3. A failed save leaves stored and displayed entries unchanged.
4. Reopening the same profile with uncleared browser data restores every field once without duplication (REQ-8).

## Review and AI Use

All worksheet steps remain X: AI-generated, not independently human-verified. The separate-chat exercise was completed in chat 01a22edd-7e2d-76c3-b3b8-db7a0c214ab3 using only Steps 5-7 as its initial project context. Recorded decision counts: initial 18; after R8-R9, 16; after R10-R11, 11. The final run identified 0 behavioral gaps within scope; the 11 remaining choices are discretionary design decisions, not failed acceptance tests. All 20 final tests passed using simulated browser events and persistence. Actual browser reopening is untested. R8-R9 clarified startup errors and form lifecycle; R10-R11 clarified whitespace, validation timing, closed-form submission, loaded JSON shape, and single-instance scope. Proposed product decisions still require Will's independent review. No implementation was added to the WatchNext repository.

## Self-Check Decision Record

The final 11 unspecified design choices were: implementation language/dependencies; layout and styling; extra interface labels; native form control selection; focus and error announcements; presentation of all fields; storage mechanism/key and IDs; synchronous save adapter contract; defensive copying; local server choice; and test tooling. They may be chosen during implementation without changing the stated acceptance behavior.

## References

- [MDN trim](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim)
- [MDN spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax)
- WatchNext SRS v1.0: UC-1, REQ-1 through REQ-5, REQ-8, NFR-2.