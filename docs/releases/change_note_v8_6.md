# ACE Live Tracker V8.6 — Change Note

- **Date:** Friday, Dec 18, 2026 (PT)
- **Base file (untouched):** `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_5_1.html`
  - Size: `996,631 B`
  - SHA-256: `273e35a64ba621c513606be5c563c5cc08cdbdf44aaa67db7f6bc777b4930829`
- **Output file:** `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6.html`
  - Size after QA patch: `1,023,352 B` (pre-QA build: `1,018,496 B`)
  - SHA-256 after QA patch: `5c2c9056ebe8c7f701396322ea25f0c67488dcd21304b1ce8f66031968953a4a` (pre-QA: `ff6517165a4d84f09aeb15dce98cf758244ddc059bb157120e9b4d331060fe53`)
- **Screenshots:** `/workspace/railmap_bot/releases/shots_v8_6/` (16 screenshots)

---

## Summary of V8.6 Changes

### 1. `Trains` Tab — Map-First Hero + Sculpted Pills (ZERO Directional Arrows)
- **Default phone view (~87% unobstructed map):** Clean full-corridor view with zero shuttle pins/lines and zero forced Great America card.
- **Sculpted train pills (Variant A — NO directional arrows `▸`/`◂`/`▶`/`◀`):** Dark-slate `#162033` rounded capsules (ACE plum `#77297D` when selected) with emerald (on-time) / amber (delayed) status dot, tabular train ID, optional `+Xm` delay chip, and right-edge clamping (`trainLabelsInsideEdges`) so `ACE05` never clips at Stockton on `320×568` or `390×844`.
- **Zero-flicker in-place DOM updates preserved:** `syncMarkerDom` updates classes, `.tp-id`, and `.tp-delay` in place without ever calling `setIcon()` on existing markers.
- **Dual-stroke corridor track & haloed station labels:** Soft outer halo + crisp white rail casing (`#FFFFFF`, weight 7) underneath `#77297D` ACE plum track core, plus multi-directional white-haloed station labels (`Stockton` through `San Jose`, keeping `Lat/Man`).
- **Variant A half-height phone drawer & capsule:** Compact `44 px` floating capsule (`Live trains` + count badge + `▲`) opens a half-height bottom sheet leaving the top ~38–45% of the live map (and zoom controls) visible and tappable. Tapping the visible map, `Hide ▾`, or `Esc` collapses it.
- **1-tap Flighty-style train mini card (`#sheet`):** Added live corridor progress bar (`Stockton → San Jose` / `San Jose → Stockton`), `44×44 px` dismiss button (`×`), and map-tap / `Esc` dismissal.

### 2. `Shuttles` Tab — Mandatory Full-Coverage `fitBounds` + Compact Dots + Half-Height Drawer
- **Full-coverage `fitBounds` on entering `Shuttles`:** Added `shuttleAllBounds()` and `fitAllShuttles()` combining all 8 `ACE_SHUTTLES` route polylines, all `ACE_SHUTTLE_TRIPS` stops, and live shuttle positions with padding clear of topbar, zoom controls, and bottom capsule/nav. Entering `Shuttles` (and live fold/unfold resize) fits 100% of all 8 corridors and dots inside the viewport across `320×568`, `390×844`, `740×860`, and `1440×900`. Removed the `z >= SHUTTLE_MIN_ZOOM` hide gate while on `Shuttles` so narrow screens never drop routes.
- **Clean tab isolation & corridor restore:** Leaving `Shuttles` for `Trains` or `Schedules` immediately removes all shuttle markers, labels, and polylines (`0` on map) and restores the Stockton–San Jose corridor bounds on `Trains`. Also removed the stray `setShuttlesActive(true)` call in `scChipStrip` so `Schedules` never enables shuttles.
- **Compact Variant A shuttle dots + route-focus dimming:** Replaced overlapping text-pill clouds with compact circular color-coded dots inside `44×44 px` touch hit targets (dark WCAG contrast ring on Yellow/Violet/Gray, keyboard `Enter`/`Space` focusable). Focusing a route (dot, chip, or card) reveals that route's clean pill label, highlights its corridor, and dims the other 7 routes and dots to `15%` opacity (`opacity: 0.15`).
- **Matching phone capsule & half-height drawer:** Entering `Shuttles` on phone opens to ~86% clean auto-fitted map with `44 px` floating `Live shuttles · 8 routes ▲` capsule. Tapping opens the half-height drawer (top ~45% map live & tappable) with single-line `Shuttles` header, `Map pins: On/Off`, `Hide ▾`, honest hub banner (`All 8 shuttles meet ACE XX · Dep. X:XX` — *"Waiting together at Great America hub"*), 8-route chips, VTA codes (`822–831`), and 1-tap `Schedule ›` jump.

### 3. `Schedules` Tab — Native-App Polish (Mockup 3)
- Added `shuttleWaveCardHtml` next-wave transfer header card (`ACE XX · Great America Hub` / `NEXT WAVE` / `Train arrives X:XX → All 8 shuttles dep. X:XX`).
- Added compact tabular stop-time matrix (`.sc-rt-tbl`) on single-route views with next-wave column highlight (`#FAF2FC`) and `font-variant-numeric: tabular-nums`.
- Upgraded desktop `@container` 8×4 matrix with `Arr. X:XX → Dep. X:XX` column subheaders, shuttle time spans, and next-wave column highlighting.

### 4. Closed V8.5.1 Polish & Backlog Items
- **P1:** Added right padding on open phone `Trains` drawer handle row and `.p-head` (`84–88 px`) + `white-space: nowrap` on `.tt th .th-state` so `320 px` header/clock/delay badges never collide with `Hide ▾`.
- **P2 / B5:** Single-line `<h2>Shuttles</h2>` (`white-space: nowrap`) verified `22 px` height at `320 px` and `390 px`.
- **P3:** Synced `aria-expanded` and accessible expand/collapse labels on `#railHandle` and `#shHandle`.
- **B1:** Dynamic `aria-label` (`"Hide shuttle pins on map"` / `"Show shuttle pins on map"`) and `aria-pressed` on `#shMapPins`.
- **B2:** Toggling `Map pins: Off → On` preserves the user's selected `shuttleFocus` route filter.
- **B3:** Removed dead `shuttleFocus` assignment in `jumpToShuttleSchedule`.
- **B4:** Tapping the visible top ~45% map area outside an open phone `Trains` or `Shuttles` half-height drawer (or pressing `Esc`) collapses it cleanly.

---

## Protected Lines & Static Hygiene Verification
Verified by script against untouched `ACE_Live_Tracker_Positron_Key_v8_5_1.html`:
- `ACE_KEY`: byte-identical
- `ACE_ROUTE`: byte-identical
- `ACE_SPEED_PROFILE`: byte-identical
- `ACE_STATIONS`: byte-identical
- `ACE_SHUTTLE_SHAPES`: byte-identical
- `ACE_SHUTTLE_TRIPS`: byte-identical
- `ACE_EMBEDDED_SCHEDULES`: byte-identical
- CARTO `L.tileLayer` URL line: byte-identical
- Both `api.511.org` feed URL lines: byte-identical
- External CDN `<script>` / `<link>` tags: **0**
- `#6B7380`: **0** (`--muted: #4B5563`)
- Active `backdrop-filter:` CSS rules: **0**
- `startViewTransition`: **0**
- Directional arrows (`▸`, `◂`, `▶`, `◀`) in train pills: **0**

---

## Offline Playwright Verification Results
Executed via `/workspace/railmap_bot/tools/venv/bin/python /workspace/railmap_bot/work/v86/verify_v86.py` blocking all external network except CARTO basemap tiles (plus dedicated 100% offline blocked-tiles run; live 511/train/shuttle feeds never contacted):

- **JS/console errors:** **0** across all viewports (`320×568`, `390×844`, `717×829`, `740×860`, `841×701`, `720×450`, `1440×900`).
- **Full-coverage shuttle `fitBounds` (all 8 polylines = 293 pts + all 8 dots):**
  - `320×568`: `zoom=10`, `oobPts=0`, `dots=8`, `oobDots=0`
  - `390×844`: `zoom=11`, `oobPts=0`, `dots=8`, `oobDots=0`
  - `740×860`: `zoom=10`, `oobPts=0`, `dots=8`, `oobDots=0`
  - `1440×900`: `zoom=12`, `oobPts=0`, `dots=8`, `oobDots=0`
- **Tab isolation & corridor restore:** `Trains` = `0` shuttle dots / `shuttleLayer=False`; `Schedules` (including Gray route chip click) = `0` shuttle dots / `shuttleLayer=False`; `Shuttles → Trains` clears all shuttles and restores corridor `zoom=9`.
- **Zero-flicker train markers (8 live-motion ticks):** `MutationObserver` recorded `0` removals, `0` re-adds, identical DOM nodes, `opacity === 1`, `visibility === 'visible'`, `0` directional arrows, `ACE05` unclipped at `320×568` and `390×844`.
- **Half-height drawers & B4:** `Trains` (`visibleMapPx=299`, `38%`) and `Shuttles` (`visibleMapPx=282`) leave top map live & clickable; map click collapses both cleanly.
- **Route-focus dimming & B1–B2:** Focusing `Green` dims all 7 other routes to `opacity=0.15` (`dimmedDots=7`, `focusedDots=1`); `Map pins: Off → On` preserves `shuttleFocus='green'` and updates `aria-pressed` & `aria-label`.
- **Regressions:** F1 bfcache `pagehide → pageshow` restarts `_tickTimer` & `_pollTimer`; foldable 50/50 split (`740×860` `20 px` hinge gutter, `717×829`, `841×701`); 200% zoom (`720×450`, `land`); desktop `1440×900` 8×4 matrix (`9` rows incl. Gray L1/L2, `1` next-wave highlight); 100% offline blocked-tiles fallback; Brown PM ACE04 GA `3:39 PM`, Green AM 5 stops, Gray `Line 1` & `Line 2`.

## Screenshots Saved
- `/workspace/railmap_bot/releases/shots_v8_6/01_390x844_trains_first_look.png`
- `/workspace/railmap_bot/releases/shots_v8_6/02_390x844_trains_half_drawer.png`
- `/workspace/railmap_bot/releases/shots_v8_6/03_390x844_train_mini_card.png`
- `/workspace/railmap_bot/releases/shots_v8_6/04_390x844_shuttles_first_look.png`
- `/workspace/railmap_bot/releases/shots_v8_6/05_390x844_shuttles_half_drawer_focus.png`
- `/workspace/railmap_bot/releases/shots_v8_6/06_320x568_shuttles_first_look.png`
- `/workspace/railmap_bot/releases/shots_v8_6/07_740x860_duo_trains_split.png`
- `/workspace/railmap_bot/releases/shots_v8_6/08_740x860_duo_shuttles_split.png`
- `/workspace/railmap_bot/releases/shots_v8_6/09_390x844_schedules_shuttles.png`
- `/workspace/railmap_bot/releases/shots_v8_6/10_1440x900_desktop_schedules_matrix.png`


---

## QA Patch (Code Reviewer + Web Designer unified list), applied in place

Pre-QA copy kept at `/workspace/railmap_bot/work/v86/v8_6_pre_qa.html`. Base `v8_5_1` untouched (996,631 B, SHA-256 `273e35a6…4930829`).

### F1 / B1: 8×4 shuttle matrix clipped the 4th column
- `table.sh-mx { table-layout: fixed; width: 100% }`; route column 105 px; header and route labels wrap.
- Trip cells stack on two lines: departure on line 1, arrow + end time on line 2 in muted #4B5563.
- Column headers wrap (ACE 0X / Next Wave / Arr. / Dep.).

### F2: +Xm delay chip never rendered
- `trainDelayTag` read `d.min`; `delayInfo()` returns `mins`. Now `return (d && d.mins > 0) ? ('+' + d.mins + 'm') : '';`.

### F3: past or weekend waves shown as next
- New `shuttleWaveState(isAm)`: no wave on Sat/Sun (PT), or when every gaSec of that half-day is more than 300 s past.
- Hub banner (`renderShuttlesTab`), `shuttleWaveCardHtml`, matrix / grouped / single-route next-column highlight and `#scNextNote` all use it. `#shHubDep` hidden when there is no wave. No column highlighted when none is upcoming.
- Neutral copy: "Weekday service" (weekend); "No more shuttle waves today" (after the last PM wave).
- Added beyond the list: on a weekday after the AM waves finish and before noon, the hub banner rolls to the next PM wave instead of saying "No more shuttle waves today". The AM Schedules view shows "No more AM shuttle waves today" with no highlight. Found when the suite ran at 09:31 PT Fri.

### P4: phone train mini card covered the tab bar
- Phone `#sheet` anchored at `bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom) + 8px)`, inset 10 px, 18 px radius. (The file's variable is `--tabbar-h`, not `--tab-h`.)
- Root cause of the hidden tab bar: `#primaryNav` sits inside `.rail`, and `body.detail .rail { display:none }` hid it. In phone detail mode the rail now stays laid out at height 0 with only the tab bar visible and tappable.

### P6: open phone Shuttles drawer
- Open phone Shuttles drawer height capped so about 40–45% of the shuttle map stays visible, matching Trains.

### Verification
`/workspace/railmap_bot/work/v86/verify_v86.py` extended. All pages run on a fixed clock, Fri 2026-12-18 06:30 PT, unless a case sets its own, so results do not depend on wall time. The B4 Shuttles map-click check now picks an empty map point, because at some times a shuttle dot sat at the fixed (200, 140) point and correctly opened its card. Non-file requests are aborted except CARTO basemap tiles for screenshots. Live feeds never contacted.

| Check | Result |
|---|---|
| Existing V8.6 suite (390×844, 320×568, 740×860, 1440×900, regressions) | ALL PASSED, 0 JS/console errors |
| F1/B1 841×701 AM / PM | PASS: scrollWidth 384 ≤ clientWidth 386; right 829 ≤ inner 829 |
| F1/B1 1024×768 AM / PM | PASS: 413 ≤ 415; right 1012 ≤ 1012 |
| F1/B1 1280×800 AM / PM | PASS: 413 ≤ 415; right 1268 ≤ 1268 |
| F1/B1 1440×900 AM / PM | PASS: 413 ≤ 415; right 1428 ≤ 1428; route col 105 px; 2 cell lines |
| F2 synthetic +7m train | PASS: .delayed in markerHtml and syncMarkerDom; +7m visible; amber dot rgb(245,158,11); on-time train not delayed; 0 arrows |
| F3 Fri 22:30 PT | PASS: hub "No more shuttle waves today", dep pill hidden; AM and PM cards/notes neutral; 0 next highlights |
| F3 Sat 10:00 PT | PASS: hub "Weekday service", dep pill hidden; AM and PM neutral; 0 next highlights |
| F3 Fri 06:30 PT control | PASS: hub "All 8 shuttles meet ACE03"; next wave shown |
| F3 Fri 10:00 PT midday (added) | PASS: hub "All 8 shuttles meet ACE02" Arr. 2:14; AM view "No more AM shuttle waves today", 0 highlights; PM NEXT: ACE02 |
| P4 390×844 | PASS: #sheet bottom 790 ≤ tab bar top 793; tap on Shuttles lands on the tab and switches to shuttles while the card is open |
| P6 360×640 | PASS: 42% of map visible above open Shuttles drawer |
| P6 390×844 | PASS: 43% of map visible above open Shuttles drawer |
| QA patch assertions | ALL PASSED |

Protected lines byte-identical to v8_5_1: ACE_ROUTE, ACE_SPEED_PROFILE, ACE_STATIONS, ACE_SHUTTLES, ACE_SHUTTLE_SHAPES, ACE_SHUTTLE_TRIPS, ACE_EMBEDDED_SCHEDULES, ACE_KEY, CARTO tile URL line, both 511 feed URL lines. backdrop-filter declarations 0; startViewTransition calls 0; setInterval count unchanged (2, with 2 clearInterval).

### Screenshots (/workspace/railmap_bot/releases/shots_v8_6/)
01–10 recaptured; new 11–16:
- 03_390x844_train_mini_card.png: card above the visible tab bar
- 05_390x844_shuttles_half_drawer_focus.png, 13_360x640_shuttles_half_drawer.png: P6
- 10_1440x900_desktop_schedules_matrix.png, 11_841x701_fold_schedules_matrix_pm.png: F1/B1, all 4 train columns visible
- 12_390x844_delayed_pill_plus7m.png: +7m amber delayed pill
- 14_390x844_schedules_fri_2230.png, 15_390x844_schedules_sat_1000.png, 16_390x844_schedules_fri_1000_midday.png: F3
