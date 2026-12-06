# Stacked tile header

## Goal
Make tile names readable no matter how long the words or how narrow the screen, and cut the size differences between tiles on the same page.

## New tile header layout

```text
┌──────────────────────────────────────┐
│ [Status]                    [👁] [✎] │  ← top row: status left, icons right
│ [avatar] Character Name That Is      │  ← name gets the full width
│          Quite Long…                 │     cut off after 2 lines
│          🩸 Clan / date / place      │  ← subtitle, one line
└──────────────────────────────────────┘
```

- The status and the view/edit icons move to their own slim top row. The name no longer competes with them for space.
- The name uses the full width under the avatar or icon, wraps only between words, and is cut off after two lines with "…". Hovering shows the full name, and screen readers read all of it.
- The subtitle (clan, date, location) stays on one line and is cut off if too long.
- A tile with no status or icons skips the top row entirely.

## Where it applies
The header is shared, so one change updates every tile page: Characters, Coteries, Locations, Stories, Sessions, the dashboard tiles and the kitchen-sink reference page.

## Technical details
- Rework `EntityCardHeaderBar` in `src/components/ui/entity-card.tsx`: render a top `flex justify-between` row with the `badge` and `actions` slots when either is set, then a `leading + title/subtitle` row.
- Title: `line-clamp-2 break-words hyphens-auto`, plus a `title` attribute when the content is a plain string (an optional `titleText` prop covers highlighted titles).
- Subtitle: `truncate` on one line.
- Keep the props API unchanged so callers need no edits; check each caller for anything passed in the badge slot that looks wrong on the left.
- Check: Playwright on the kitchen-sink page at 1280, 1030 and 375 px with a long name, confirming the name stays at most two lines and the icons don't overlap it.
- Add an AGENTS.md rule: tile headers put status and actions above a full-width, two-line-clamped title.
