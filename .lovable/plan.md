# Temporary Battle Tracker

## Goal

Add a fast, at-the-table battle board for the active chronicle. The Storyteller can assemble player characters, create manual or AI-generated opponents, arrange initiative, and track the battle without adding opponents to Characters or changing character records.

Battles are deliberately temporary: state lives only on the open board, is not sent to the shared database or browser storage, and is discarded when the battle ends or the page is left or refreshed.

## User experience

### 1. Start and populate a battle

- Add **Battle Tracker** to the Tools section of the desktop rail and the mobile More menu, at `/battle`.
- Start with a clearly labelled **Temporary battle — not saved** board.
- Offer **Add characters**, with search and a quick **Add all PCs** action. Also allow individual NPCs from Characters when they are useful as allies or existing adversaries.
- Adding a character takes an independent battle snapshot of their name, portrait, creature type, relevant attributes or dice pools, Health, Willpower, Hunger, and source-character link. Later board changes do not update the character sheet.
- On Session Detail, add **Start battle** beside the existing actions. It opens the board with that session's tagged participants already added; the board still remains temporary.

### 2. Add adversaries quickly

Provide two routes from the same board:

- **Add opponent manually:** name, side, creature type, Health and Willpower maximums, optional Hunger, initiative, dice pool, abilities, and notes. Sensible defaults make this usable in seconds and while offline.
- **Generate opponent:** choose Human, Kindred, Ghoul, or Other creature; enter a short description; generate through the provider already selected in Settings (built-in AI, the user's Google key, or Ollama).

Generation reuses the existing NPC generation pipeline, which returns structured data before the current NPC wizard saves anything. The battle flow instead opens a compact review dialog showing the opponent's name, creature type, combat pools or attributes, Health, Willpower, Hunger where applicable, powers/abilities, and notes. Everything is editable before **Add to battle**.

This path never calls `createCharacter` and has no **Save to Characters** action. “Other creature” receives battle-specific prompt guidance rather than being forced into vampire-only fields. Invalid or missing AI values are normalized to safe, editable defaults. Built-in AI and Google obey the existing online guard; Ollama retains its existing local behaviour.

### 3. Run the battle on one board

- A top bar holds an editable battle name, round counter, current-turn indicator, **Start battle**, **Next turn**, and **End battle**.
- All participants appear in one initiative-ordered list. Player, ally, adversary, and neutral sides use badges and accents rather than separate lists that obscure turn order.
- Each participant row/card shows:
  - editable initiative and a drag-free move up/down control for ties or Storyteller rulings;
  - name, side, creature type, and source-character link where one exists;
  - interactive Health and Willpower boxes using the app's existing `/` and `×` visual language;
  - Hunger for Kindred;
  - conditions, defeated/withdrawn state, and a compact notes area;
  - **Damage / heal**, **Spend Willpower**, **Roll dice**, **Edit**, and **Remove** actions.
- The active participant is visually prominent. **Next turn** advances through the order and increments the round after the last participant; defeated or withdrawn participants can be skipped without deleting their record.
- Desktop uses wide rows so several trackers remain visible together. At 375 px each row becomes a stacked card with large touch targets, and the round/current-turn controls remain accessible in a compact sticky bar.
- **Roll dice** opens the existing compact V5 roller with the participant's pool and Hunger prefilled. Willpower rerolls and Hunger changes can be reflected back into that participant through optional callbacks; existing standalone dice pages keep their current behaviour.

### 4. Guided V5 assistance without taking over the table

Put the calculations in small pure helpers so the interface and tests use exactly the same rules:

- Initiative can be typed directly or rolled with a visible, editable pool. Sort high to low, preserve a stable manual order for ties, and never prevent the Storyteller from reordering.
- Apply Superficial and Aggravated damage separately, keep totals within tracker capacity, and handle Superficial overflow by converting it to Aggravated damage according to the chosen V5 tracking behaviour.
- Healing asks which damage type to remove and never silently removes the other type.
- Spending one Willpower adds one Superficial Willpower damage; disable the action when no spendable Willpower remains.
- When Health or Willpower is full, display **Impaired** and a clear dice-pool penalty warning. The dice dialog exposes the penalty visibly and allows the Storyteller to override it rather than hiding an automatic modifier.
- When Health is entirely Aggravated, show a prominent creature-appropriate incapacitation warning and require the Storyteller to choose the resulting condition; do not automatically declare death, torpor, or another outcome for every creature type.
- Hunger remains clamped to 0–5. Rouse results can prompt a Hunger update, but the Storyteller confirms it.

This phase does not automate attacks, defence, weapon damage, or opposed combat rolls.

### 5. End safely

- **End battle** opens a confirmation explaining that the board and all generated opponents will be discarded.
- While a battle is active, show the temporary-state label and a browser refresh/close warning. Do not write drafts to localStorage or create battle history.
- Removing a participant also asks for confirmation when they have damage, conditions, or notes, reducing accidental loss during play.

## Build order

1. **Battle model and rules:** add typed combatant/board state, a `useReducer`-based board controller, and pure helpers for snapshots, initiative ordering, damage, healing, Willpower, Hunger, conditions, and turn advancement.
2. **Rule tests:** add focused tests beside the existing unit tests for damage overflow, clamping, healing by type, Willpower spending, Impairment, Hunger bounds, initiative ties, skipped participants, and round advancement.
3. **Opponent intake:** add the manual editor, generated-opponent review, and the adapter from existing NPC output to a battle-only combatant. Extend the shared generation prompt/provider path only as needed for Other creatures, preserving the existing Generator-to-Characters flow.
4. **Board components:** build the responsive participant rows, interactive tracker boxes, damage/heal dialog, condition controls, compact dice integration, and board toolbar.
5. **Routes and entry points:** register `/battle`, add desktop/mobile navigation, and add the session-participant launch action.
6. **Verification:** run the unit tests and platform typecheck/build checks; exercise generation callbacks with mocked provider responses and verify manual play, dice callbacks, temporary-state warnings, and end/remove confirmations in the running app at desktop and 375 px. Clearly separate isolated checks from any signed-in checks that remain unavailable.

## Technical boundaries

- New code belongs under `src/components/battle/`, `src/lib/battle/`, and a `src/pages/BattleTracker.tsx` route, with a battle hook only if it keeps the page readable.
- No new dependencies are needed.
- No migrations, generated database types, grants, RLS policies, or shared-database changes are needed.
- Do not modify the existing Characters create/update hooks for battle state; source character IDs are references inside the temporary snapshot only.
- Keep all generator providers and credentials on their current paths. Add no secret or external service.
- Preserve existing NPC generation, standalone dice rolling, character sheets, session editing, and navigation behaviour outside the new entry points.

## Possible later additions

Only after the temporary board proves useful: saved/resumable battles, an explicit **Copy opponent to Characters** action, battle summaries added to Session Recorder, or fuller attack/defence automation. Each would be a separate decision and is not part of this implementation.
