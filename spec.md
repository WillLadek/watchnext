# WatchNext Feature Specification

## UC-1 Add a Watchlist Entry

Author: Will Ladek. Status: proposed rules for human review.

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

16 same-session automated checks passed for validation, normalization, defaults, failure, duplicates, cancel, and nonmutation. These do not prove browser behavior or human verification.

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

All worksheet steps are X: AI-generated, not independently human-verified. The separate-chat check has NOT been run, so its before/after decision counts are not supplied. Same-session refinement defined title-error precedence and duplicate-title behavior. Proposed choices need Will to review them. No implementation has been added to the app.

## References

- [MDN trim](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim)
- [MDN spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax)
- WatchNext SRS v1.0: UC-1, REQ-1 through REQ-5, REQ-8, NFR-2.