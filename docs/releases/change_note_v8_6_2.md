# ACE Live Tracker V8.6.2: change note

- Base (untouched): `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_1.html`, 1,023,756 B, SHA-256 `57ba864768ae7be852c0bdadd43d5d7a74105d3dea7f7b3b0db2943242bcc128`
- Output: `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_2.html`, **1,027,350 B, SHA-256 `b884b9473a63cb2d0acc7a9e44a778a482b327a028f6cca17e7a224b90fa14e9`** (after the QA patch below; before the patch: 1,025,523 B, `48077ffbab1adee2d25fe53ba02b7e305402a82a10579570ccf46f24391c46e7`)
- Diff vs base: 56 lines removed, 110 lines added.
- Build script: `/workspace/railmap_bot/work/v862/patch.py`. Verification: `/workspace/railmap_bot/work/v862/verify_v862.py` (output `verify_v862.txt`) and the V8.6.1 regression suite `/workspace/railmap_bot/work/v862/verify_reg.py` (output `verify_reg.txt`).

## Changes

1. **No more duplicate stacked cards under a single-route shuttle schedule.**
   - `shuttleScheduleSingleRouteHtml` no longer renders the stacked per-train cards (`ACE02 Train departs …` with stop lists) under the timetable grid. The view is now the hub wave card, the route header and the grid.
   - The grid moved into a new helper, `shuttleRouteGridHtml(runs, nextId)`. Stop rows come from the run with the most stops, and each cell is matched by stop name.
   - **Gray "All Gray"** had no grid in V8.6.1 (6 runs, so only the stacked cards). It now shows one grid per line, headed `Gray · Line 1` and `Gray · Line 2` (`.sc-line-hdr`).
   - **Fix in Gray Line 2 PM:** V8.6.1 filled ACE06/ACE08 by row index when a stop name didn't match. That put ACE02's times (1:44, 1:46) on Kifer & Oakmead Village and Kifer & Texas Instruments, which those runs skip. Those cells now show `—`.
   - Removed dead CSS: the `.sc-stop-list` rules, and `.sc-stop-list .st-t` in the tabular-nums selector. `.sc-train-group` stays because the All · 8 grouped list still uses it.
   - Auto-scroll now targets the next-wave column header of the grid when there is no `.sc-train-group.is-next`.
   - The All · 8 view (matrix plus grouped list) is unchanged.

2. **The map stays in shuttle view on Schedules → Shuttles.**
   - New `shuttleMapView()`: true on the Shuttles tab, and on Schedules when `scMode === 'shuttles'`. `shuttlesShownOnMap()` uses it.
   - New `syncScheduleMapView(force)` runs when the Schedules tab opens, when the Trains/Shuttles sub-tab changes, when a route chip is picked, and when a matrix row is picked. `jumpToShuttleSchedule` (the `Schedule ›` button) reaches it through `setActiveTab('schedules')`.
     - Schedules → Shuttles: saves the corridor view, turns shuttles on, and sets `shuttleFocus` to the selected route, or to none for All · 8. A selected route is framed with `fitBounds` on its corridor (no animation, so a quick chip change can't leave the previous view). All · 8 is framed with `fitAllShuttles()`.
     - Schedules → Trains: turns shuttles off and calls `aceHomeView(false)`, which gives the Stockton–San Jose corridor with 0 shuttle dots or lines.
   - `setActiveTab` was flattened. The main Trains tab still clears shuttles and restores the corridor.
   - `uiReflow` (resize, fold/unfold, rotate) reframes the shuttle map while on Schedules → Shuttles instead of falling back to the home view.
   - On phones the Schedules sheet covers the map, as before. The map state underneath is still shuttle view.

3. **The top-left pill counts shuttles in shuttle view.**
   - "Live" for shuttles means out on the published timetable right now. `scheduledShuttlesNow()` is the list that draws the `· Live` shuttle dots and gives route cards their `Live` status. There is no shuttle GPS feed.
   - New `liveShuttleCount()`. In shuttle view `updateLivePill()` shows `N live`, or `No shuttles running` on a weekday with none out, or `Weekday service` on weekends.
   - `setActiveTab` and `syncScheduleMapView` update the pill right away. The 1 s tick refreshes it after `syncGpsBanner`, so in shuttle view the pill keeps the shuttle count even while train GPS is paused. The GPS banner itself is unchanged.
   - Trains and Schedules → Trains keep the train count logic unchanged.
   - Note: from about 16:05 PT, Gray runs Line 1 and Line 2 at the same time, so 9 shuttle vehicles can be out. The pill then reads `9 live`, matching the 9 `· Live` dots. All 8 route cards read Live.

4. **Polish:** `text-wrap: balance` on `.sh-hub-sub` and `.sc-wave-sub`.

## Protected lines (vs V8.6.1, by script)
ACE_ROUTE, ACE_SPEED_PROFILE, ACE_STATIONS, ACE_SHUTTLES, ACE_SHUTTLE_SHAPES, ACE_SHUTTLE_TRIPS, ACE_EMBEDDED_SCHEDULES, ACE_KEY, the CARTO `L.tileLayer` line, and both `api.511.org` feed URL lines are byte-identical. The V8.6.1 base hash is unchanged.

Hygiene: no `backdrop-filter` declarations, no `startViewTransition`, no `#6B7380`, no new external CDN tags, `setInterval` count unchanged (2), no `sc-stop-list` left.

## Verification (offline Playwright; every non-file request aborted except `*.basemaps.cartocdn.com`)

**V8.6.2 suite: 250 passed, 0 failed.** Viewports: 320×568, 360×640, 390×844, 740×860, 841×701, 1280×800, 1440×900. Synthetic state: Fri 15:20 PT, 1 live train (ACE04) and 8 shuttles out.

| Check | Result |
|---|---|
| JS/console errors | 0 on every viewport and clock |
| Pill on Trains | `1 live` |
| Pill on Shuttles | `8 live`, 8 dots |
| `Schedule ›` on Green → Schedules → Shuttles → Green | route=green, focus=green, 8 dots, 7 dimmed, other 7 lines at 0.15, zoom > 10, Green corridor fully in the visible map (focOob=0) |
| Pill on Schedules → Shuttles | `8 live` |
| Green single-route PM | 1 grid, 0 stacked cards, 0 stop lists |
| `All · 8` chip | focus none, 8 dots, 0 dimmed, pill `8 live`; oobPts=0, oobDots=0 on 740/841/1280/1440 |
| Chips Violet / Gray / Brown | focus set, dimming correct, focused corridor in view on desktop and Duo |
| Gray All Gray / Line 1 / Line 2, AM and PM | All Gray: 2 grids with headings; Line 1 and Line 2: 1 grid each; 0 stacked cards |
| Green AM and PM | 1 grid, 0 stacked cards |
| Schedules → Trains | 0 dots, shuttle layer off, zoom ≤ 10, pill `1 live` |
| Back to Schedules → Shuttles | 8 dots, shuttle view, pill `8 live` |
| Main Trains | 0 dots, layer off, zoom ≤ 10, pill `1 live` |
| Main Schedules (defaults to Shuttles) | shuttle view, pill `8 live` |
| Live resize on Schedules → Shuttles | 390×844 → 740×860 → 390×844 and 740×860 → 860×740: stays in shuttle view, focused corridor in view |

### Pill by clock (390×844 and 1440×900)

| Clock | Shuttles out | Trains | Shuttles | Schedules → Shuttles | Schedules → Trains |
|---|---|---|---|---|---|
| Fri 07:45 (1 live train injected) | 8 | `1 live` | `8 live` | `8 live` | `1 live` |
| Fri 13:40 | 3 | `No trains running` | `3 live` | `3 live` | `No trains running` |
| Fri 16:30 | 9 (Gray L1 + L2) | `No trains running` | `9 live` | `9 live` | `No trains running` |
| Fri 22:30 | 0 | `No trains running` | `No shuttles running` | `No shuttles running` | `No trains running` |
| Sat 10:00 | 0 | `No trains running` | `Weekday service` | `Weekday service` | `No trains running` |

The periodic tick on Shuttles keeps the shuttle wording. With feeds aborted (train GPS paused), V8.6.1 showed `GPS paused` on every tab. V8.6.2 shows `GPS paused` on Trains and Schedules → Trains, and `8 live` on Shuttles and Schedules → Shuttles.

### Grid parity vs V8.6.1 (1440×900, every route, AM and PM)
Every single-route grid is cell-for-cell identical to V8.6.1, except Gray Line 2 PM, where the two skipped-stop cells described above now show `—`. V8.6.1 stacked cards below the grid: 4 per route (6 for All Gray, 3 per Gray line). V8.6.2: 0.

### V8.6.1 regression suite (adapted: base = V8.6.1; the `Schedule ›` and Schedules → Shuttles checks now expect shuttle view instead of 0 dots)
**371 passed, 0 failed.** Covers Option A cards-only Shuttles, no Map pins toggle, card focus and reset paths, wrapped Schedules chips, matrix overflow and "S. Sunnyvale" wrap, AM/PM copy and neutral states, tab isolation on Trains, zero train DOM rebuilds and no pill arrows, F2 +7m, P4, B4, and F1 bfcache.

## Screenshots (`/workspace/railmap_bot/releases/shots_v8_6_2/`)
Synthetic 1 live train (ACE04). Shot 01 is Fri 07:45 PT; shots 02–07 are Fri 15:20 PT. Both times have 8 shuttles out.
- `01_1440x900_desktop_shuttles_pill_8live.png`
- `02_1440x900_desktop_schedule_jump_green.png`
- `03_1440x900_desktop_schedules_shuttles_all8.png`
- `04_1440x900_desktop_schedules_trains.png`
- `05_390x844_phone_schedule_jump_green.png`
- `06_740x860_duo_schedule_jump_green.png`
- `07_1440x900_desktop_schedules_gray_all.png` (extra: Gray All Gray with the two line grids)

## QA patch (in place, Fri Dec 18, 2026, ~4:40 PM PT)

Patch script: `/workspace/railmap_bot/work/v862/patch_qa.py` (applied to a copy of the pre-patch file, `/workspace/railmap_bot/work/v862/v862_prepatch.html`). Focused verification: `/workspace/railmap_bot/work/v862/verify_qa.py`, output `verify_qa.txt`.

1. **F1, Gray Line 2 PM dropped Evelyn & Holly Terrace.** `shuttleRouteGridHtml` now builds its stop rows from the union of every run's stops, inserted in route order (the code QA supplied). `Gray · Line 2` PM and `All Gray` PM now list Kifer & Oakmead Village (1:44, —, —), Kifer & Texas Instruments (1:46, —, —), Evelyn & Holly Terrace (—, 4:07, 5:00), then Wolfe & Arques.
2. **R1, off-hours pill wording on phones.** In shuttle view with no shuttles out, widths up to 640 px show `0 live` (weekday off-hours) or `Weekdays` (weekend). Wider screens keep `No shuttles running` / `Weekday service`. `uiReflow` (the debounced resize/orientation/visualViewport handler) now calls `updateLivePill()`, so a resize or fold/unfold switches the wording right away.
3. **B1, train-return pill sync.** In `updateLivePill`, the train branch now runs `if (pillHolding) { if (gpsPaused) syncGpsBanner(); return; }`, so leaving shuttle view while train GPS is paused writes `GPS paused` inside the same call.
4. **Emerald shuttle pill while train GPS is paused.** `updateLivePill` sets `sh-pill-live` on the body in shuttle view when shuttles are out, and `sh-pill-idle` when none are. Both are cleared outside shuttle view. CSS overrides the amber `gps-paused` pill and dot: emerald live style (`#E6F4EC` / `#14532D`, dot `#2E9B57`, pulse) when shuttles are out, and the neutral off-hours style (`#F3F4F6` / `#374151`, dot `#9AA3B0`) when none are. Trains and Schedules → Trains keep the amber `GPS paused` pill.

Changed regions vs the pre-patch V8.6.2 (line numbers are pre-patch): CSS after line 1755 (override rules); `updateLivePill` lines 5164–5169; `uiReflow` line 5562; `shuttleRouteGridHtml` lines 6173–6176. Protected lines vs V8.6.1 are byte-identical: ACE_ROUTE, ACE_SPEED_PROFILE, ACE_STATIONS, ACE_SHUTTLES, ACE_SHUTTLE_SHAPES, ACE_SHUTTLE_TRIPS, ACE_EMBEDDED_SCHEDULES, ACE_KEY, the CARTO tile line and both 511 feed URL lines. V8.6.1 is untouched (`57ba8647…bcc128`). `setInterval` count is unchanged (2).

### Verification (offline; every non-file request aborted except `*.basemaps.cartocdn.com`)
Focused suite: **72 passed, 0 failed**.
- JS/console errors: 0 across 26 page loads at 320×568, 360×640, 390×844, 740×860 and 1440×900.
- F1: `Gray · Line 2` PM and `All Gray` PM (Line 2 grid) both show the rows above, with Evelyn & Holly Terrace directly before Wolfe & Arques.
- R1: at 320×568, 360×640 and 390×844, on both Shuttles and Schedules → Shuttles, the pill reads `0 live` on Fri 22:30 PT and `Weekdays` on Sat 10:00 PT. The title's scrollWidth equals its clientWidth every time (62/62 for Shuttles, 78/78 for Schedules), so nothing is truncated. At 1440×900 the pill reads `No shuttles running` and `Weekday service`. Resizing 390→740 switches `0 live` to `No shuttles running` (and `Weekdays` to `Weekday service`), and 740→390 switches back.
- B1: with feeds aborted (`gpsPaused` true) on Fri 15:20 PT, switching Shuttles (`8 live`) → Trains writes only `GPS paused` to the pill (checked by logging every write to the pill text). The same holds for Schedules → Shuttles → Schedules → Trains. Checked at 390, 740 and 1440.
- Emerald: with `gpsPaused` true, the pill on Shuttles and on Schedules → Shuttles has background `rgb(230, 244, 236)`, text `#14532D` and an emerald pulsing dot `rgb(46, 155, 87)`. After leaving for Trains it is amber `GPS paused`. Off-hours in shuttle view with `gpsPaused` true, the pill stays neutral gray.
- V8.6.1 regression suite: 371 passed, 0 failed.
- V8.6.2 suite re-run: 246 passed, 4 failed. All 4 failures are expected from this patch: 3 are the new phone off-hours wording at 390×844 (`0 live` / `Weekdays` where that suite expects the long strings), and 1 is the Gray Line 2 PM grid, which now has the added Evelyn & Holly Terrace row and so differs from V8.6.1.

Screenshots updated: `shots_v8_6_2/01_1440x900_desktop_shuttles_pill_8live.png`, `shots_v8_6_2/07_1440x900_desktop_schedules_gray_all.png` (scrolled to show the Gray Line 2 Evelyn & Holly Terrace row). New: `shots_v8_6_2/08_320x568_phone_offhours_pill.png` (Fri 22:30 PT, `0 live`, title `Shuttles` not truncated).
