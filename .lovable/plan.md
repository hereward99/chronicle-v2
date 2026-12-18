# Lightweight Battle Tracker

## Goal

Add a fast, temporary battle board at `/battle` for the active chronicle. It should be quicker than transcribing character sheets onto paper: select the participants, put them in initiative order, and tap Health or Willpower boxes as the battle proceeds.

Generated opponents belong only to the board. They are not added to Characters, and changes made on the board never change existing character sheets.

The board itself is not saved. The only optional permanent output is a short, editable battle account appended to an existing Session or used as the summary of a new Session.

## The board

### Add participants

- Add **Battle Tracker** to Tools in the desktop rail and the mobile More menu.
- **Add existing characters** opens a searchable, chronicle-scoped multi-select list containing both PCs and NPCs.
- Each selected character can be assigned to **Players**, **Adversaries**, or **Neutral**, so any existing character can be used as an adversary. Default PCs to Players and NPCs to Adversaries, but always allow the Storyteller to change it.
- Include **Add all PCs** as a one-tap shortcut.
- Adding an existing character copies only the small amount needed for battle: source-character ID, name, portrait, creature/clan, Health and Willpower maximums/current damage, and Hunger where relevant.

### Add a temporary opponent

- **Generate opponent** provides one compact dialog: Human, Kindred, Ghoul, or Other creature; a short description; and Generate.
- Reuse the existing NPC prompt and the provider selected in Settings: built-in AI, the user's Google key, or Ollama. Extract shared provider dispatch if needed rather than duplicating another version of it.
- Show a small editable review after generation: name, creature type, primary dice pool, Health maximum, Willpower maximum, optional Hunger, and a short abilities/notes field.
- **Add to battle** places the reviewed opponent on the board. It never calls `createCharacter`, and there is no automatic save to Characters.
- Also provide **Add manually** with the same small set of fields, so AI is never required and the board remains useful offline.
- Normalize missing or malformed generated numbers to safe editable defaults. “Other creature” gets prompt guidance that avoids forcing vampire-only traits onto it.

### Run the battle with minimal controls

Use one responsive ordered list, not separate team panels:

1. Initiative number.
2. Name, portrait, side, and creature/clan.
3. Health tracker.
4. Willpower tracker.
5. Optional Hunger and primary dice pool.
6. Remove and edit actions.

Interaction stays deliberately simple:

- Edit initiative directly, then use **Sort by initiative**. Up/down buttons allow manual ordering and tie-breaking without dragging.
- Health and Willpower use the app's familiar `/` for Superficial and `×` for Aggravated. Tapping a box cycles it through empty, Superficial, Aggravated, and empty again; keyboard activation does the same.
- Maximum tracker sizes and Hunger can be edited in the small participant editor. Values are clamped to valid ranges, but there is no rules interpretation.
- No automatic Impairment, damage conversion, incapacitation, turn advancement, round counter, attack rolls, defence, or dice-roller integration in this version.
- On desktop, each participant is a compact wide row. At 375 px, the same content becomes a stacked card with large tap targets and no horizontal scrolling.
- The board name is editable. A **Temporary — board not saved** label remains visible.

## Save a brief account to a Session

A **Save battle account** button opens one small dialog with:

- An editable account textarea, prefilled with a concise template containing the battle name and participant names in their current initiative order. The Storyteller can replace it with their own account; no AI summary is required.
- A choice of **Existing Session** or **New Session**.
- For an existing Session, a chronicle-scoped Session selector. Saving appends the account to the existing summary with a clear separator; it never overwrites the current summary.
- For a new Session, title and date fields, plus an optional Story selector. The battle account becomes the new Session summary. Default the title to the battle name and the date to today.
- Respect the existing 3,000-character Session-summary limit, including when appending. Show a validation message instead of truncating either the old summary or the new account.
- Use the existing `createSession` and `updateSession` hooks so chronicle scoping, validation, cache invalidation, and notifications remain consistent. Disable saving while offline and preserve the dialog content after a failed save.
- After success, show a link to the affected Session. Saving an account does not clear the board.
- A newly created record is an ordinary Session: it appears in the Sessions list, has the normal detail page, and can subsequently use the existing Edit dialog and Session Recorder like any other Session.

No Session schema change is needed. The battle account is ordinary user-authored Session summary text.

## Clear the board

- **Clear board** asks for confirmation if participants are present, warning that temporary opponents and tracker changes will be lost.
- If no battle account has been saved, the confirmation mentions that option without forcing it.
- Leaving or refreshing the page discards the temporary board; do not add draft storage or battle-history tables.

## Build order

1. Add the small battle participant types and local state helpers for existing-character snapshots, generated-opponent conversion, initiative sorting/manual ordering, and tracker-box cycling.
2. Build the existing-character picker and compact manual/generated opponent dialog without invoking the Character-saving NPC wizard.
3. Build the responsive `/battle` board and register its desktop/mobile navigation entries.
4. Add the Save Battle Account dialog using the existing Session hooks and summary limits.
5. Add focused unit tests for initiative ordering, tracker cycling/clamping, opponent conversion, and appending a battle account without overwriting an existing summary.
6. Run the tests and platform checks. In the running app, check rapid box tapping, manual reordering, existing PCs/NPCs on either side, mocked opponent generation, failed/successful Session saves, and the 375 px layout. Distinguish isolated checks from signed-in verification if no authenticated test session is available.

## Technical boundaries

- Keep new code under `src/components/battle/`, `src/lib/battle/`, and `src/pages/BattleTracker.tsx`.
- Keep battle state in React component state; no `useReducer`, localStorage, battle table, battle-combatant table, migration, or generated database-type change is needed.
- No new dependencies or external services.
- Do not alter existing character records, the Generator's save-to-Characters flow, the standalone Dice Roller, or Session Recorder.
- Preserve the shared V1/V2 database by using only existing Session create/update operations.

## Later, only if wanted

Saved/resumable battles, current-turn controls, guided V5 damage handling, dice integration, or copying a generated opponent into Characters remain separate follow-ups, not part of this lightweight version.
