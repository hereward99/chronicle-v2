# Remove the story preview

Put the Stories page back to how it was before the preview: tiles only, with the eye button opening the full story as before.

## What changes
- The panel "Preview" button disappears from each story tile.
- The side panel (wide screens) and slide-up sheet (phones) are gone.
- The tile grid goes back to its normal column layout.
- Character and Location previews stay as they are.

## Technical details
- Delete `src/components/stories/StoryPreview.tsx`.
- In `src/pages/Stories.tsx`: remove the import, `previewIdentity` state, position/derived preview logic and auto-clear effect, the preview-aware `gridCols` and two-column wrapper, the Preview button on cards, and the `<StoryPreview>` mount. Restore the grid to `md:grid-cols-2 lg:grid-cols-3`.
- `AGENTS.md`: remove the story-preview rule (and fix the missing line break before it).
- `roadmap.md`: drop the "Story preview: verify" item; note it was removed by choice.
- Check the build log is clean afterward.
