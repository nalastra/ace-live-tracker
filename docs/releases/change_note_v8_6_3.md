# ACE Live Tracker V8.6.3: change note

- Base (untouched): /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_2.html (1,027,350 B, SHA-256 b884b9473a63cb2d0acc7a9e44a778a482b327a028f6cca17e7a224b90fa14e9)
- Output: /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_3.html (1,032,283 B, SHA-256 6e047081308812d9953e293364a9abebe2f6942c8e23034b5be352e3e109732e)
- Screenshots: /workspace/railmap_bot/releases/shots_v8_6_3/
- Work + verification: /workspace/railmap_bot/work/v863/ (verify.py, verify.txt)

## Changes

1. Schedules scrolls as one sheet. Only the Trains | Shuttles switcher (#scModeSeg) stays pinned. The AM/PM (or WB/EB) toggle, the route chip strip, the Gray Line 1/2 sub-pills and the status / "Offline ready" row now sit inside a new scroll container #scScroll, together with #scBody. #scScroll uses overflow-y: auto and -webkit-overflow-scrolling: touch. #scBody no longer scrolls on its own (overflow: visible), so there is no nested scroller.
   - Behavior change: opening Schedules, or switching mode, direction or route, used to auto-scroll the schedule body so the next-wave row sat at the top. The controls now scroll with the schedule, so that auto-scroll would have hidden them. A freshly opened view now starts at the top (scScroll.scrollTop = 0), with the controls visible, and the next wave stays highlighted.
   - The sticky train-table header (.stt thead th) still sticks to the top of #scScroll.
2. Schedules route chips fit in 2 rows. #scChipStrip chips now use padding 0 5px, gap 5 px, font 0.75 rem, and the strip gap is 4 px. Tap height stays 44 px. On phones (<= 640 px) the pinned switcher padding is slimmer, and the switcher buttons keep a 44 px tap height.
3. Home follows the current view. In shuttle view (Shuttles, or Schedules -> Shuttles), Home clears the route focus back to all 8, resets scShuttleRoute to all on Schedules, and calls fitAllShuttles(true). On Trains and Schedules -> Trains it still calls aceHomeView(true) (the full Stockton-San Jose corridor).
4. Off-hours shuttle pill dot. body.sh-pill-idle .dot-live is now #6B7280, with no pulse. When train GPS is paused, the existing V8.6.2 rule keeps the dot at its neutral gray #9AA3B0. In both cases the dot is gray, not green. With shuttles live, the dot stays emerald.
5. Trains "All stations" drawer (phone). The Westbound/Eastbound toggle (#gridSeg) and the legend (#pFoot) moved into a new scroll container #gridScroll, together with #gridwrap. Only the drawer header (All stations + Hide) stays pinned.
   - On phones (<= 640 px): the direction bar is a single line (bar 48 px, buttons 44 px); the empty panel head is hidden; station rows are 36 px (were 50); the column header is compact.
   - When the shown trains change, #gridScroll resets to the top.
   - Phone Shuttles drawer: the hub banner moved out of the pinned Shuttles header into a new #shScroll wrapper with the route cards, so it scrolls away with them. The Shuttles + Hide header stays pinned. On desktop and fold layouts #shScroll is display: contents, so the layout is unchanged.

## Protected lines
All byte-identical to v8_6_2 (checked by script): ACE_ROUTE, ACE_SPEED_PROFILE, ACE_STATIONS, ACE_SHUTTLES, ACE_SHUTTLE_SHAPES, ACE_SHUTTLE_TRIPS, ACE_EMBEDDED_SCHEDULES, ACE_KEY, the CARTO L.tileLayer line, and both api.511.org feed lines (2). The base v8_6_2 hash is unchanged.
Hygiene: setInterval count unchanged (2); 0 backdrop-filter declarations; no startViewTransition; no #6B7380; no new external CDN tags; innerHTML count unchanged (20).

## Verification (Playwright + headless Chrome, offline)
Every non-file request was aborted except CARTO tiles. 20 aborted requests, all to api.511.org VehicleMonitoring. 165 checks passed, 0 failed in about 117 s. There were 0 JS or console errors at every viewport.

| Check | Result |
|---|---|
| Schedules structure (390x660, 360x600, 320x568, 390x844, 740x860, 1280x800, 1440x900) | AM/PM, chips, Gray sub-pills, status and body are inside #scScroll; the switcher is pinned; every view opens at scrollTop 0 |
| Schedules -> Shuttles scrolled 260 px (390x660 / 360x600 / 320x568 / 390x844 / 1440x900) | Switcher top unchanged. AM/PM, chips and status are above the scroll top. Visible schedule height: 282->479, 222->419, 140->387, 466->663, 587->784 px |
| Schedules -> Trains scrolled (390x660 / 360x600) | Reached the end of the scroll (98 / 158 px). Direction and status are above the scroll top; the switcher stays pinned |
| Chip rows | 2 rows on 360x600, 390x660, 390x844, 740x860, 1280x800, 1440x900. 320x568 has 3 rows (allowed). No overflow (scrollWidth <= clientWidth, chip right <= strip right). Chip height 44 px; switcher buttons 44 px |
| V8.6.2 invariants (1440x900, 390x660) | Single-route Green PM has 0 stacked cards. Gray Line 2 PM and All Gray PM include Evelyn & Holly Terrace (-, 4:07, 5:00). The Green chip and Schedule > Purple keep the shuttle map focused. Desktop matrix has no overflow |
| Pill dot, off-hours | Late weekday 0 live / No shuttles running and weekend Weekdays / Weekday service: dot #9AA3B0 (GPS paused, feeds aborted), no pulse. With GPS not paused: dot #6B7280. Midday with shuttles live: emerald #2E9B57 |
| Home, Shuttles | Green focused, then panned, then Home: focus cleared, All 8 reset hidden, zoom and center equal fitAllShuttles() (390: zoom 11; 1440: zoom 12), 0 dimmed dots |
| Home, Schedules -> Shuttles | Brown chip, then Home: focus cleared, scRoute=all, All 8 pressed, all 293 shuttle points on screen, not the corridor |
| Home, Trains and Schedules -> Trains | Full ACE corridor framed (both route ends in view), shuttles off the map |
| Item 5, Trains drawer at 390x600 | Direction toggle and legend are inside #gridScroll. 3 station rows visible before scrolling; 5 after scrolling past the direction bar (64 px, bar above the scroll top); legend reached at the end. Direction bar is single-line, 48 px, buttons 44 px, no overflow. Map above the drawer: 182 px. Hide collapses the drawer |
| Item 5, Trains drawer at 360x580 / 320x568 | 3 rows before scrolling; 4 after scrolling past the direction bar. Map above the drawer: 180 px |
| Item 5, Shuttles drawer at 390x600 / 360x580 / 320x568 | Hub banner is inside #shScroll and scrolls away. Visible route cards before -> after scrolling: 2->3, 2->3, 1->3 (at 320 a second card is partly visible). Map above the drawer: 227 / 218 / 213 px |
| Item 5, Schedules at 390x600 / 360x580 / 320x568 | Chip rows 2 / 2 / 3. After scrolling, AM/PM, chips and status are out of view and the switcher stays pinned |

Notes for QA:
- On phone, the Schedules panel covers the map, so the Home button cannot be tapped there. The phone Home checks triggered the button with a DOM click. The desktop Home checks were also run through a DOM click, for consistency.
- The midday offline pill read "1 live", which is the scheduled-shuttle count at 13:30 PT with feeds aborted. The dot check only depends on whether the count is above 0.

## Screenshots
- shots_v8_6_3/01_390x660_cover_schedules_shuttles_top.png
- shots_v8_6_3/02_390x660_cover_schedules_shuttles_scrolled.png
- shots_v8_6_3/03_360x600_short_phone_schedules_shuttles_top.png
- shots_v8_6_3/04_360x600_short_phone_schedules_shuttles_scrolled.png
- shots_v8_6_3/05_390x660_cover_schedules_trains_scrolled.png
- shots_v8_6_3/06_1440x900_desktop_schedules_shuttles.png
- shots_v8_6_3/07_390x600_cover_trains_drawer_top.png
- shots_v8_6_3/08_390x600_cover_trains_drawer_scrolled.png

## Code Reviewer F1 Patch (in-place on V8.6.3)
- Hoisted the `if (autoScroll)` `#scScroll.scrollTop = 0` reset in `renderSchedulesTab()` above `if (scMode === 'trains')` (removing the duplicate at the bottom of the function) so switching from a scrolled `Schedules → Shuttles` view to `Schedules → Trains` always resets `scrollTop` to `0` with the `Westbound / Eastbound` bar visible at top.
- Verified offline via Playwright (`390×600`, `360×580`, `1440×900`): scrolled `Shuttles → Trains` lands at `scrollTop === 0` with `dirTop >= scTop`, scrolled `Trains → Shuttles` lands at `scrollTop === 0`, 0 JS errors, all protected lines byte-identical to V8.6.2.
- Final V8.6.3 size: `1,032,283 B`, SHA-256: `6e047081308812d9953e293364a9abebe2f6942c8e23034b5be352e3e109732e`.
