# Architecture rules

- Use the shared CastPicker through GroupMembersPanel for character membership editing; keep persistence callbacks in the owning editor so session drafts and immediate group updates retain their existing save behavior.
- Calculate cast changes only against characters supplied by the chronicle-scoped parent, preserving memberships absent from the visible candidate list.
- Keep named character views as browser-local snapshots scoped by authenticated user and chronicle; key the saved-view controls by that scope to prevent cross-scope state reuse without changing existing toolbar persistence.
- Keep character preview identity in the owning list, derive its content from current filtered chronicle data, and reuse one preview body in a desktop pane or mobile sheet; this avoids stale copies and keeps bulk selection independent.
- Keep location preview identity scoped to the owning list's chronicle, derive navigation from the filtered geographic order, and reuse one body in the desktop pane and mobile sheet; this prevents stale previews without changing detail routes or editor persistence.
- Entity tile headers put status and actions on their own top row above a full-width title that wraps only between words and is never clamped; this keeps long names legible at any width.

- Keep the battle module as chronicle-keyed, in-memory snapshots; persist only explicit generated-opponent NPC creation through useCharacters and optional accounts through existing Session hooks, so combat edits never change existing sheets or add V1 schema.
