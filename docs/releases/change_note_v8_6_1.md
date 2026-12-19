# ACE Live Tracker V8.6.1: change note

- Base (untouched): `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6.html`, 1,023,352 B, SHA-256 `5c2c9056ebe8c7f701396322ea25f0c67488dcd21304b1ce8f66031968953a4a`
- Output: `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_1.html`, 1,023,756 B, SHA-256 `57ba864768ae7be852c0bdadd43d5d7a74105d3dea7f7b3b0db2943242bcc128`
- Reference: `/workspace/web_designer_bot/mockups/ACE_V8_6_1_Shuttles_Option_A_vs_B.html` (Option A)
- Verification script: `/workspace/railmap_bot/work/v861/verify_v861.py`, output `/workspace/railmap_bot/work/v861/verify_final.txt`

## Changes

1. **Option A, cards-only selector on Shuttles.**
   - Removed the `#shChipStrip` chip strip from the Shuttles panel markup, along with its render code and click handler.
   - The 8 route cards are now the only selector, and all 8 stay listed while one route is focused. In V8.6, focusing a route filtered the list down to that one card.
   - Each card's main button carries `aria-pressed` (true on the focused card). The focused card gets the active border plus an inset ring.
   - Tapping the focused card again, pressing Enter/Space on it again, tapping `← All 8`, or tapping empty map space returns to all 8.
   - `Schedule ›` still jumps straight to that route's offline schedule. It is a separate button, so it does not toggle the card.
   - **Reset button `← All 8`** (`#shShowAll`, 70×44 px, `aria-label="Show all 8 shuttle routes"`). It is shown only while one route is focused.
     - It sits in the Shuttles header row, next to `Hide ▾`, not in the hub banner. I tried the banner placement from the Option A phone mockup: the longer transfer note plus the button squeezed the banner, and at 320 px the banner grew to 112 px and pushed the cards out of view.
     - After a reset, focus moves to the first route card.
2. **Map pins toggle removed.** Deleted `#shMapPins`, `shuttleMapPins`, `syncShuttlePinsBtn()`, the toggle handler, and the `.sh-pins-btn` / `.sh-zoom-btn` CSS, which nothing else used. On the Shuttles tab, shuttle lines and pins are always shown. Trains and Schedules still show 0 shuttle pins or lines.
3. **Schedules → Shuttles chips.** `#scChipStrip` now wraps onto rows (`flex-wrap: wrap; overflow-x: visible`) instead of scrolling sideways with the scrollbar hidden. All 9 chips are visible, and each is at least 44 px tall.
4. **AM/PM transfer copy.** New helper `shuttleTransferNote(isAm, trainId, shSec)`. It computes the minute gap from the shuttle time shown for the wave and the train's Great America time.
   - AM: `N-min timed transfer · Shuttles hold for delayed ACE trains`
   - PM: `N-min transfer · Shuttles drop off at Great America platform`
   - Used by the Shuttles hub banner (`#shHubSub`) and the Schedules wave card (`.sc-wave-sub`, in both the All-routes and single-route views). This replaces the hardcoded `5-min timed transfer · Shuttles hold for delayed ACE trains`, which V8.6 showed in PM too.
   - It also replaces the hub sub-lines `Waiting together at Great America hub` (AM) and `Timed arrivals into Great America hub` (PM). The static placeholder text `Waiting together…` in the markup was cleared.
   - The F3 neutral states (weekend, no more waves) are unchanged.
5. **Matrix wrap.**
   - `.sh-mx-rt`, `.sh-mx-area` and `table.sh-mx tbody th` now use `overflow-wrap: normal`.
   - At render time, a non-breaking space is inserted after `N.`/`S.`/`W.`/`E.` in the area, and in `Gray · Line 1/2`, so the label wraps as `Gray ·` / `Line 1`. The protected data is not changed.
6. **Phone half-height Shuttles drawer.**
   - Height is now `min(48dvh, … − 210px)`, capped at 54% of the map area. This leaves 46% of the live map above the drawer on 390×844 and 360×640, and 47% on 320×568.
   - On phones the route rows are tighter (min-height 54 px, gap 6 px), so 4 rows show on 390×844.

## Protected lines (vs v8_6, by script)
ACE_ROUTE, ACE_SPEED_PROFILE, ACE_STATIONS, ACE_SHUTTLES, ACE_SHUTTLE_SHAPES, ACE_SHUTTLE_TRIPS, ACE_EMBEDDED_SCHEDULES, ACE_KEY, the CARTO `L.tileLayer` line, and both `api.511.org` feed URL lines (2) are byte-identical. The v8_6 base hash is unchanged.

Hygiene: no `backdrop-filter` declarations (only the 2 old comments saying it was removed), no `startViewTransition`, no `#6B7380`, no new external CDN tags. No references remain to `shMapPins`, `shuttleMapPins`, `syncShuttlePinsBtn`, `shChipStrip`, `sh-zoom-btn` or `Map pins`.

## Verification (offline Playwright, all non-file requests aborted except `*.basemaps.cartocdn.com`; 27 aborted, 0 feed hits)

**Result: 370 passed, 0 failed.** Viewports: 320×568, 360×640, 390×844, 740×860, 841×701, 1024×768, 1280×800, 1440×900, each at Fri 06:30 PT (AM) and Fri 13:30 PT (PM).

| Check | Result |
|---|---|
| JS/console errors, all viewports and clocks | 0 |
| Shuttles panel chip strip / Map pins control | 0 / 0 everywhere |
| Full-coverage shuttle fitBounds | oobPts=0, dots=8, oobDots=0 everywhere (zoom 10–12) |
| 8 cards, zero vertical scroll (list scrollHeight ≤ clientHeight, 8 visible) | 1440×900 [716, 716]; 1280×800 [616, 616]; 740×860 [680, 680] |
| 390×844 phone drawer | open; live map above = 46%; 4 route rows visible |
| 360×640 / 320×568 phone drawer | live map above = 46% / 47%; header no overflow, including when focused |
| Card focus (Green) | focus=green, 8 cards still listed, other 7 lines at 0.15, 7 dimmed dots, aria-pressed true only on Green, active class on Green |
| Reset button | visible only when focused, 70×44 px |
| Reset paths: re-tap card / `← All 8` / empty map tap / Space | all restore all 8 and hide the reset (AM pass, every viewport); Enter focuses |
| `Schedule ›` on Purple | Schedules tab, route=purple, header "Purple · West Milpitas", 0 shuttle dots |
| Schedules chips, all 9 visible, no overflow | 1440/1280/1024: 2 rows; 841/740/390/360/320: 3 rows; scrollWidth ≤ clientWidth; rightmost chip ≤ strip right; min height 44 |
| Schedules chips selectable | Yellow selects, All · 8 returns |
| Matrix 841×701, 1024×768, 1280×800, 1440×900, AM and PM, at both clocks | rendered; scrollWidth ≤ clientWidth (384/386, 413/415); no orphan `S.`/`N.`/`W.`; "S. Sunnyvale" stays on one line |
| Tab isolation | Trains and Schedules: 0 shuttle dots, shuttleLayer false; 0 train pill arrows |
| Zero-flicker | 8 ticks: 0 removed, 0 added, same nodes |
| F2 +7m pill, P4 mini card above tab bar, B4 map click collapses both drawers, F1 bfcache timer restart | pass |

### AM/PM copy (mocked clocks, 390×844 and 1440×900)

| Clock | Hub banner | Schedules wave card |
|---|---|---|
| Fri 06:30 PT | All 8 shuttles meet ACE03 · `3-min timed transfer · Shuttles hold for delayed ACE trains` · Dep. 7:31 | Train arrives 7:28 → All 8 shuttles dep. 7:31 · `3-min timed transfer · Shuttles hold for delayed ACE trains` (single-route view same) |
| Fri 13:30 PT | All 8 shuttles meet ACE02 · `10-min transfer · Shuttles drop off at Great America platform` · Arr. 2:14 | All 8 shuttles arr. by 2:14 → Train departs 2:24 · `10-min transfer · Shuttles drop off at Great America platform` (single-route view same). No "Shuttles hold", "wait for", "waiting together" or "5-min" in the Shuttles panel or the Schedules AM/PM views |
| Fri 10:00 PT | Hub rolls to ACE02 with the PM drop-off copy; AM schedules view neutral | pass |
| Fri 22:30 PT | "No more shuttle waves today", departure pill hidden | pass |
| Sat 10:00 PT | "Weekday service", departure pill hidden | pass |

Computed gaps for every wave: AM ACE01/03/05/07 = 3 min. PM ACE02/04/06 = 10 min. PM ACE08 = 10 min, measured from the 5:39 PM time the card shows. Orange reaches Great America at 5:40 PM, so measured from the last arrival of all 8 the gap would be 9 min.

## Screenshots (`/workspace/railmap_bot/releases/shots_v8_6_1/`)
- `01_1440x900_desktop_shuttles_all8.png`
- `02_1440x900_desktop_shuttles_focused.png`
- `03_390x844_phone_shuttles_drawer_all8.png`
- `04_390x844_phone_shuttles_drawer_focused.png`
- `05_740x860_duo_shuttles_split.png`
- `06_1440x900_desktop_schedules_am.png`
- `07_1440x900_desktop_schedules_pm.png`
- `08_390x844_phone_schedules_pm.png`

## Notes
- The reset pill reads `← All 8` on every layout. The desktop mockup used "Show all 8"; the spec accepts either.
- On desktop the hub banner's AM sub-line wraps so "trains" falls on a second line. It is readable and not clipped.
- On 320 px the card meta line is cut with an ellipsis ("N. Santa Clara · Meet…"). This was already the case in V8.6.
