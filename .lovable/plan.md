# Stacked tile header

## Goal
Make tile names readable no matter how long the words or how narrow the screen, and cut the size differences between tiles on the same page.

## New tile header layout

```text
┌──────────────────────────────────────┐
│ [Status]                    [👁] [✎] │  ← top row: status left, icons right
│ [avatar] Character Name That Is      │  ← name gets the full width
│          Quite Long                  │     wraps between whole words
│          🩸 Clan / date / place      │  ← subtitle, one line
└──────────────────────────────────────┘
```

- The status and the view/edit icons move to their own slim top row. The name no longer competes with them for space.
- The name uses the full width under the avatar or icon and wraps only between whole words, never mid-word and with no hyphens. It always shows in full, even if the tile gets taller. Only a single word wider than the whole tile would be split, so it can't spill outside.
- The subtitle (clan, date, location) stays on one line and is cut off if too long.
- A tile with no status or icons skips the top row entirely.

## Where it applies
The header is shared, so one change updates every tile page: Characters, Coteries, Locations, Stories, Sessions, the dashboard tiles and the kitchen-sink reference page.

## Technical details
- Rework `EntityCardHeaderBar` in `src/components/ui/entity-card.tsx`: render a top `flex justify-between` row with the `badge` and `actions` slots when either is set, then a `leading + title/subtitle` row.
- Title: drop `break-words`; use `break-normal hyphens-none` with `[overflow-wrap:break-word]` only as the last-resort fallback for a single word wider than the tile. No line clamp.
- Subtitle: `truncate` on one line.
- Keep the props API unchanged so callers need no edits; check each caller for anything passed in the badge slot that looks wrong on the left.
- Check: Playwright on the kitchen-sink page at 1280, 1030 and 375 px with a long name, confirming multi-word names wrap only at spaces, show in full, and the icons don't overlap them.
- Add an AGENTS.md rule: tile headers put status and actions above a full-width title that wraps only between words and is never clamped.
