# Save Generated Battle Opponents as Characters

## Goal

Add an explicit **Save to Characters** action for opponents generated on the Battle Tracker. Saving is always optional: generating or adding an opponent to the temporary board still does not create a database record.

A saved opponent becomes an ordinary NPC in the active chronicle, appears on the Characters page, and opens at `/characters/:id` with the normal detail view and Edit dialog.

## Current behavior

- `GenerateOpponent` passes the generated result through `generatedOpponent`, which reduces it to a compact `Combatant` containing board statistics and notes.
- `ParticipantEditor` can review that compact opponent before or after it is added to the board.
- `BattleTracker` already has chronicle-scoped character data and the active chronicle, but no character-create callback reaches the board.
- `useCharacters.createCharacter` uses the shared character hook, which supplies the authenticated user ID, inserts the record, invalidates character queries, and reports success or failure.
- The board currently retains no saved-character identity for a generated opponent, so its UI cannot distinguish an unsaved generated opponent from one already copied to Characters.

## User flow

### Save during review

- After generation, the compact review dialog gains a secondary **Save to Characters** button alongside **Add to battle**.
- The button saves the current reviewed values, including any edits made in the dialog.
- Saving does not automatically add the opponent to the battle, close the dialog, or clear the board.
- While saving, disable both save and add actions to prevent duplicate submissions.
- On success, replace the save button with a clear **Saved to Characters** state and an **Open character** link. The Storyteller can still choose **Add to battle**.

### Save after joining the board

- A generated opponent that has already been added shows a small **Save to Characters** action on its participant row.
- The action uses the opponent's latest board edits, so the saved NPC reflects the name, creature/clan, tracker maxima, Hunger, and notes currently shown.
- After success, show the saved state and character link instead of another save button. Repeated clicks must not create duplicates.
- Existing characters added from the database never show this action. Manually created opponents remain board-only in this iteration.

### Failure, offline, and navigation

- Disable the save action while offline, using the app's standard offline button behavior.
- On failure, keep the review and board participant intact and allow retry; do not mark the opponent as saved.
- Saving to Characters does not save the battle itself, alter initiative or trackers, save a Session account, or change any pre-existing character.
- Changing chronicles continues to reset the keyed board; the create callback always uses the chronicle captured by the current board.

## Character data to preserve

Retain the original generated NPC result alongside the compact board snapshot instead of discarding fields that the board does not display.

When saving:

- Create an **NPC** with **Active** status in the active chronicle.
- Preserve supported generated details such as concept, sire, attributes, skills, disciplines/powers, advantages/flaws, convictions/touchstones, appearance, history, notes, and relevant Kindred traits.
- Apply current review/board edits to the corresponding saved fields rather than silently restoring stale generated values.
- Save Health and Willpower maxima. Do not copy transient battle state such as initiative, side, current superficial/aggravated damage, or board-only ordering into the new character.
- Preserve a generated dice-pool configuration when one was supplied; do not invent a second pool configuration merely from the board's derived primary-pool display.
- For Humans, Ghouls, and Other creatures, omit or null vampire-only fields as appropriate; only Kindred receive Hunger and other vampire-specific traits.
- Use explicit allowlisted mapping and safe normalization rather than spreading untrusted generated JSON into the insert payload. Respect existing character text and numeric limits.

No database or generated-type changes are required.

## Implementation

1. Extend the battle model with generated-origin metadata and a retained, normalized generated-character payload. Keep this separate from `sourceId`, which continues to identify existing database characters and can hold the new character ID after a successful save.
2. Add a pure `characterInputFromGeneratedOpponent` helper that combines retained generated detail with current board edits and returns the existing `createCharacter` input shape. Add focused unit tests beside the current battle-model tests.
3. Pass `createCharacter` from `BattleTracker` through `BattleBoard`; keep persistence in the page-level owner, as with Session account saving.
4. Add save state, busy handling, offline protection, and saved-character links to `ParticipantEditor` and `BattleBoard`. Ensure the generated opponent on the board receives the returned character ID exactly once.
5. Update the battle feature memory and architecture rule: generation remains non-persisting by default, while an explicit user action may create a new NPC through the existing character hook; combat edits still never update existing sheets.
6. Mark the lightweight battle-tracker roadmap item complete only after the board, this save flow, and available checks have passed; otherwise record the remaining verification separately.

## Verification

- Unit-test full-detail preservation, current-edit overrides, active-chronicle/NPC/Active defaults, non-Kindred field handling, and exclusion of transient combat damage and initiative.
- Exercise save during review and save after adding, including editing first, successful save, failed save/retry, offline disabling, and protection against double submission.
- Confirm that a saved generated opponent appears in Characters and opens its normal detail route when an authenticated test session is available.
- Check desktop and 375 px layouts so the new action and saved state do not squeeze participant names or tracker controls.
- Run the battle test suite and inspect the platform build result after the final change. Clearly distinguish isolated browser checks from signed-in database verification if authentication remains unavailable.
