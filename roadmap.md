# Roadmap

- [x] Nav rail tooltips auto-hide (disableHoverableContent on TooltipProvider)
- [x] Fix blank screen when viewing some characters (legacy data normalization)
- [x] Phase 1 shell: NavRail, ContextDrawer, QuickCreateFab, trimmed mobile nav, surface elevation tokens, tokens memory
- [x] Phase 2: Sessions V2 journal experience
- [x] Phase 2 step 1–2: session_beats storage + Session Recorder (beats, consequences, loose ends → "Loose Ends" checklist, attendance)
- [x] Phase 2 step 3: Journal & Log views on /sessions
- [x] Phase 2 step 4a: "Previously on…" recap
- [x] Phase 2 step 4b: session PDF cover page
- [x] Phase 3: "Table" dashboard — last-session recap, prep & loose-ends panels, at-the-table quick actions, stats ribbon (replaces stats-card grid + activity feed)
- [x] Phase 4a: shared cast picker in existing session, story, coterie and faction membership editors — search, clan/type/coterie filters, select all, PC shortcut, staged add/remove and optional roles; unit and isolated browser checks pass
- [ ] Cast picker: verify saved memberships through signed-in editors (blocked: no managed browser session for the shared external backend)
- [ ] Cast picker follow-through: faction filters, last-session/summary shortcuts and batched group persistence
- [x] Phase 4a: saved character filter views — save, apply, update/rename and delete browser-local snapshots per user/chronicle; six unit tests and isolated desktop/mobile control checks pass
- [ ] Saved views: verify on the signed-in Characters page (blocked: no managed browser session for the shared external backend)
- [x] Phase 4a: two-pane character preview — desktop pane and mobile sheet; isolated browser checks pass for navigation, independent selection, edit callback, links and offline editing guard at desktop and 375 px
- [ ] Character preview: verify with real chronicle data on the signed-in Characters page (blocked: shared external backend has no available authenticated test session; live browser redirects to /auth)
- [x] Phase 4a: bulk removal and selected-character PDF export
- [x] Phase 4a: Locations two-pane preview — desktop pane/mobile sheet, geographic-order navigation, filtered preview clearing, full-page/map/mention links and edit callback; isolated page checks pass at desktop, 1044 px and 375 px
- [ ] Location preview: verify with real chronicle data (blocked: live browser redirects to sign-in; no authenticated session is available for the shared external backend)
- [x] Phase 4a: Stories two-pane preview (pane/sheet, tab-aware prev/next, linked characters and sessions)
- [x] Story preview removed by choice (tiles already show the same content)
- [x] Stacked tile headers: status/actions above unclamped, whole-word-wrapped names; isolated visual checks at desktop, tablet and phone portrait/landscape pass (signed-in list pages remain unverified).

- [ ] Lightweight battle tracker: temporary board, character/adversary picker, manual/AI opponents, Session account saving, tests and desktop/mobile checks
- [x] Battle generated opponents: explicit Save to Characters from review or board; full generated data retained, duplicate prevention, visible failure/retry, and offline guard checked with unit tests and isolated desktop/mobile interactions; temporary test page removed
- [ ] Battle character saving: verify a real saved NPC in the signed-in chronicle (blocked: no authenticated browser session for the shared external backend)
