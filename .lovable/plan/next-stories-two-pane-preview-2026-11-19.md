# Next: Stories two-pane preview

The last unfinished item in the "lists for managing" phase. Stories gets the same treatment as Characters and Locations.

## What you'll get
- Click a story to open a preview beside the list on desktop, or as a slide-up sheet on mobile. Clicking a story's name still opens its full page.
- The preview shows the status, summary, linked characters, sessions and locations, plus previous/next buttons that follow the current filtered list.
- Buttons to open the full story or edit it in the usual dialog. Editing is turned off while you're offline.
- The preview closes on its own if a search or filter hides that story.

## Afterwards (your choice)
1. Cast picker extras: a faction filter, an "everyone from last session" shortcut, and one save for many changes.
2. Phase 4b: a uniform summary strip at the top of all six detail pages.
3. Parked audits: draft-saved stamps and offline guards on the remaining dialogs.

## Technical details
- New StoryPreview body reused in a desktop pane and a mobile Sheet, following the Character/Location preview pattern (preview identity lives in the Stories list, scoped to the chronicle, and content comes from the current filtered data).
- Reuses existing story, link and mention hooks. No database changes.
- Isolated browser checks at desktop and 375 px; checking with your real data still depends on signing in.
