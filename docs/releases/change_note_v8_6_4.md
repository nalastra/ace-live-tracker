# ACE Live Tracker V8.6.4: change note

- Base (untouched): /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_3.html (1,032,283 B, SHA-256 6e047081308812d9953e293364a9abebe2f6942c8e23034b5be352e3e109732e)
- Output: /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_4.html (1,029,729 B, SHA-256 1f86554142ae764447676bfc531a43e28322282497d98dfc52474267d72c0ba9)
- Screenshots: /workspace/railmap_bot/releases/shots_v8_6_4/
- Work + verification: /workspace/railmap_bot/work/v864/ (verify.py, v_390x600.txt, v_390x660.txt, v_360x580.txt, v_1440x900.txt, v_rest.txt)

## Root cause: shuttle dots off their routes
The shuttle dot collision layout (shuttleStackOffsets / shuttlePlaceGroup, v8.6.3 lines ~3425-3520) moved every shuttle dot on screen, through the divIcon iconAnchor [-dx, -dy], by up to SHUTTLE_SHIFT_MAX = 260 px. It searched for a spot where the dot AND its label (counted even while the label is hidden) were clear of the top bar, controls, drawers, cards, trains and other dots. At the overview zooms used by the first Shuttles view and Home (zoom 10-12), the 8 routes meet near Great America, so the dots sit close together and the layout pushed them apart, by tens of px. A fixed screen offset covers more ground the further out the zoom, so at zoom 10 those offsets put dots in the Bay / Palo Alto / Milpitas areas, as in Nathan's 9:15 PM front-screen screenshot. This hit both the off-hours route dots (shuttleAnchorDots, 0 live) and live shuttles.

Measured on v8.6.3 at 390x600 (distance from the rendered dot centre to its own route line):
- Fri 21:15, 0 live, zoom 11: Purple 27.9 px, others 0-12 px.
- Fri 21:15, 0 live, zoom 10: Red 62.0, Green 39.3, Brown 24.2, Yellow 24.0, Violet 23.7, Gray 18.4, Orange 17.9 px.
- Fri 15:20, 8 live, zoom 11: Violet 63.0, Purple 18.4 px. Zoom 10: Violet 62.6, Gray 28.3, Green 26.0, Yellow 24.8 px.

Second, smaller cause (live only): a live shuttle's timetable position follows its trip shape (ACE_SHUTTLE_SHAPES). For the return-direction shapes of some routes, that shape runs on streets the single drawn route line (ACE_SHUTTLES pts) does not follow, by up to a few hundred metres (e.g. Yellow at 15:20 is 216 m from its drawn line, Orange up to 230 m). At overview zooms this is under 14 px, but at zoom 15 it reached 56.6 px.

## Changes
1. Shuttle dots. Removed the collision layout entirely (constants and functions deleted, no wrappers). shuttleIcon(html) now uses iconAnchor [0, 0], so every dot is drawn at its marker position with no screen offset at any zoom.
   - New shuttleOnRoutePoint(t): each marker (live shuttle or route dot) is placed at the nearest point on its own drawn route line (ACE_SHUTTLES pts), on create and on every move. Route dots were already on the line, so they do not move. A live shuttle on a return-direction shape is drawn on its route line, at the nearest point.
   - Side effect: shuttles that lay over together at Great America can overlap on screen instead of being spread into a column. Each dot keeps its 44 px hit area, and the route can still be picked from the drawer cards, the Routes menu and Schedules.
2. Top bar subtitle. New syncTopStatus() with shuttleStatusText(). On Shuttles and Schedules -> Shuttles the subtitle reads "No shuttles running" (weekday off-hours), "Weekday service" (weekend) or "Scheduled times" (shuttles live). It never shows "No trains running" or train-feed age text. The last train subtitle is kept in runTopStatus and put back on Trains and Schedules -> Trains. It is called after the train refresh writes the status, from the GPS-paused banner, on tab change and on the Schedules Trains|Shuttles switch. The 1 s age tick skips the shuttle view.

Diff regions vs v8.6.3 (lines in v8.6.3): 3425-3523 shuttle dot layout removed and shuttleOnRoutePoint added; 3566-3581 paintShuttleDots uses the snapped position and the no-offset icon; 5294 subtitle helpers added; 5312 age tick; 5775 GPS banner; 5882 refresh status; 6450 setActiveTab; 6561 Schedules mode switch. No CSS changes.

## Protected lines
All byte-identical to v8.6.3 (checked by script): ACE_ROUTE, ACE_SPEED_PROFILE, ACE_STATIONS, ACE_SHUTTLES, ACE_SHUTTLE_SHAPES, ACE_SHUTTLE_TRIPS, ACE_EMBEDDED_SCHEDULES, ACE_KEY, the CARTO L.tileLayer line, and both api.511.org feed lines (2). Base v8.6.3 hash unchanged.
Hygiene: setInterval count unchanged (2); 0 backdrop-filter declarations; no startViewTransition; no #6B7380; no new external CDN tags; innerHTML count unchanged (20).

## Verification (Playwright + headless Chrome, offline)
Every non-file request was aborted except CARTO tiles. The only aborted host was api.511.org VehicleMonitoring. Reduced motion was on so that animated Home/fit moves finish under the fixed test clock.
Final pass: 5 parallel parts (geometry per viewport + the rest), 483 checks passed, 0 failed, 70 s wall time. 0 JS or console errors.

Geometric assertion: for every visible .shuttle-dot, the distance from its rendered centre (getBoundingClientRect) to the nearest segment of its own route line (ACE_SHUTTLES pts projected with map.latLngToContainerPoint). Steps per scenario: initial Shuttles open, after pan + Home, zoom 13, 12, 10, 9, zoom 15 + pan, Home after zoom 15, Red route focused, Schedules -> Shuttles, Schedules -> Shuttles after Home.

| Viewport | Scenario | Steps checked | Dots per step | Max distance to own route (px) | Limit | Result |
|---|---|---|---|---|---|---|
| 390x600 | live Fri 15:20 | 11 | 8 | 0.63 | 14 | PASS |
| 390x600 | offhours Fri 21:15 | 11 | 8 | 0.00 | 14 | PASS |
| 390x600 | weekend Sat 10:00 | 11 | 8 | 0.00 | 14 | PASS |
| 390x660 | live Fri 15:20 | 11 | 8 | 0.63 | 14 | PASS |
| 390x660 | offhours Fri 21:15 | 11 | 8 | 0.00 | 14 | PASS |
| 390x660 | weekend Sat 10:00 | 11 | 8 | 0.00 | 14 | PASS |
| 360x580 | live Fri 15:20 | 11 | 8 | 0.58 | 14 | PASS |
| 360x580 | offhours Fri 21:15 | 11 | 8 | 0.00 | 14 | PASS |
| 360x580 | weekend Sat 10:00 | 11 | 8 | 0.00 | 14 | PASS |
| 1440x900 | live Fri 15:20 | 11 | 8 | 0.71 | 14 | PASS |
| 1440x900 | offhours Fri 21:15 | 11 | 8 | 0.00 | 14 | PASS |
| 1440x900 | weekend Sat 10:00 | 11 | 8 | 0.00 | 14 | PASS |
Baseline v8.6.3 at the same spots: up to 62 px off at zoom 10 (see Root cause).

- Subtitle: on Shuttles and Schedules -> Shuttles it read "No shuttles running" (Fri 21:15), "Scheduled times" (Fri 15:20) and "Weekday service" (Sat 10:00) at every viewport. It never read "No trains running". With the train status set in-page to "No trains running" (feed text simulated, no network), Shuttles and Schedules -> Shuttles showed the shuttle copy, and Trains and Schedules -> Trains kept "No trains running".
- Home: after a pan, Home on Shuttles returned to the same zoom and the same route bounding box as the initial fit, with all 293 shuttle route points on screen. Home with Green focused returned to the all-8 view (focus cleared, centre within 0.0005 deg of the reference fit). Home on Schedules -> Shuttles with the Brown chip reset to All 8. Home on Trains and on Schedules -> Trains framed the ACE corridor.
- Framing (fitAllShuttles, unchanged): 390x600 and 390x660 at zoom 11, route box 315x116 px on a 390 px wide map. 360x580 at zoom 10, route box 157x58 px: width-limited, because at zoom 11 the box would be 314 px wide against about 286 px of usable width. 1440x900 at zoom 12. All 293 route points are on screen in every case. No change was needed.
- V8.6.3 invariants kept: Schedules -> Shuttles scrolled 260 px moves AM/PM and status out of view with the switcher pinned. Chips are in 2 rows on 360 px and wider, with no overflow and 44 px height. F1: scrolled Shuttles -> Trains lands at scrollTop 0, and Trains -> Shuttles at 0. The 0 live pill dot is gray (rgb(154,163,176), GPS paused offline); with 8 live it is emerald. Trains drawer at 390x600 shows 3 rows before scrolling and 5 after; at 360x580, 3 and 4.

Notes for QA:
- The offline runs abort the 511 feed, so the GPS-paused banner shows and the Trains subtitle is "Scheduled times". The "No trains running" case was simulated in-page.
- At overview zooms, dots of routes that meet near Great America can overlap, because they are no longer spread apart.

## Screenshots
- shots_v8_6_4/01_390x600_cover_shuttles_2115_initial.png
- shots_v8_6_4/02_390x600_cover_shuttles_2115_after_home.png
- shots_v8_6_4/03_390x600_cover_shuttles_1520_live.png
- shots_v8_6_4/04_390x600_cover_shuttles_zoom10.png
- shots_v8_6_4/05_1440x900_desktop_shuttles_2115.png
- shots_v8_6_4/06_1440x900_desktop_shuttles_1520_live.png


## Code Reviewer F1 patch (in place on V8.6.4)
- Before this patch: 1,029,729 B, SHA-256 1f86554142ae764447676bfc531a43e28322282497d98dfc52474267d72c0ba9 (copy kept at /workspace/railmap_bot/work/v864f1/pre_f1_v864.html).
- After this patch: 1,038,403 B, SHA-256 2974bfd19aac0c679ee2fd96604d796c1085810af38d33c6f79baa96951ca01f.
- Issue: with every dot on its own route line, dots near Great America can share one tap area, and the top marker took taps meant for a dot under it (e.g. at Fri 22:30 PT, 390x600, a tap on the Purple dot lands on Brown; at Fri 16:30 PT a tap on Green lands on Gray).

Fix:
- onShuttleDotTap(t, tapPt) first calls shuttleOverlapTap(). It collects the routes of the visible, non-dimmed dots whose centres are within 22 px of the real tap point, deduplicated by route and listed in ACE_SHUTTLES order.
  - Leaflet reports a marker click at the marker's own latLng, so the tap point is read from the DOM event (clientX/clientY). Without this, a tap on Green at 16:30 was measured from Gray's centre and missed Orange and Red.
  - Keyboard Enter/Space uses the dot's own centre.
- 1 distinct route: the old open/toggle behaviour, unchanged.
- The focused route is among them: the tap clears the focus as before, and closes the chooser if it is open.
- More than 1 route and none focused: a chooser opens listing only those routes. It is a light card (role=dialog, "Choose a shuttle route") with a title "N routes here", a 44 px close button and one row per route (colour swatch, name, VTA number, area; rows 56 px). It is built with DOM calls and textContent, has no backdrop-filter, and uses z-index var(--z-cards). Focus moves to the first row.
  - It is not a Leaflet popup. A popup opens upward by default, and with 5 rows at 16:30 it ran under the top bar (top -84 px), where its rows could not be tapped. The chooser is placed above the tap point if it fits, otherwise below, otherwise to the side, and is always kept inside the clear map area (below the top bar and GPS banner, above a phone drawer or an open card).
- A chooser row closes the chooser and calls selectShuttleRoute(route, that route's dot, false), the same flow as a direct dot tap.
- The chooser closes on map tap-away, Esc (handled first, before the other layers; focus returns to the dot), Home, tab switch (setActiveTab), and map pan or zoom start (movestart/zoomstart).
- Dots stay snapped on their routes; no collision offsets were brought back.

Diff regions vs the pre-patch V8.6.4: chooser CSS; Home click; onShuttleDotTap; chooser functions added before shuttleAnchorDots; marker click/keydown pass the tap point; map click tap-away; Esc; setActiveTab.

Checks (work/v864f1/f1.py, offline, all non-file requests aborted except CARTO tiles, reduced motion on): 84 passed, 0 failed in 88 s, 0 JS errors.
- Protected lines byte-identical to V8.6.3; V8.6.3 hash unchanged. setInterval 2; innerHTML count unchanged (11); 0 backdrop-filter; no startViewTransition; no #6B7380.
- 390x600 Fri 16:30: a tap on the Green dot (top marker Gray) opens the chooser with Gray, Green, Orange, Red, Yellow. Each row focuses exactly that route and closes the chooser. Tapping again while that route is focused clears the focus with no chooser.
- 390x600 Fri 22:30: a tap on the Purple dot (top marker Brown) opens the chooser with Purple, Brown, Violet. Violet is within 22 px of that cluster, so it is listed too. Purple, the dot underneath, can be picked and focuses Purple. Each row focuses its own route, and tap-again clears.
- Chooser rows are 56 px high and the close button is 44 px. The chooser closes on tap-away, Esc, Home, tab switch, pan and zoom, at both times.
- Standalone Orange and Red dots at 390x600 and 1440x900 (15:20 and 21:15) focus immediately with no chooser.
- Max dot-to-own-route distance: 390x600 0 px (21:15) and 0.63 px (15:20); 1440x900 0 px and 0.45 px; at zoom 10, 0.56 px at most. The Shuttles subtitle reads "No shuttles running" (21:15) or "Scheduled times" (15:20).
- Screenshot: shots_v8_6_4/07_390x600_cover_shuttles_overlap_chooser.png (22:30 chooser with Purple, Brown, Violet; checked visually: clear of the top bar and drawer, rows legible).

## Code Reviewer F2 Patch (in-place on V8.6.4)
- Added `overflow-y: auto; -webkit-overflow-scrolling: touch;` to `.sh-pick-pop`.
- Added `.tab-nav` to the bottom-obstruction selectors in `placeShuttlePicker()`, computed `minY` and `bottomLimit` first, and set `el.style.maxHeight = Math.max(120, Math.floor(bottomLimit - minY)) + 'px'` before measuring `el.offsetWidth` / `el.offsetHeight` and positioning `y`.
- Verified offline via Playwright (all `api.511.org` calls aborted, 0 JS errors, all protected lines byte-identical to V8.6.3):
  - `390×600` Fri 08:30 drawer closed: 6 rows, `pop=[108..491]` within `[100..500]`, last row (`brown`) scrolled and tapped → `focus=brown`.
  - `390×600` Fri 08:30 drawer open: 6 rows, `pop=[108..279]` within `[100..287]`, last row (`brown`) scrolled and tapped → `focus=brown`.
  - `390×600` Fri 16:30 drawer open: 5 rows, `pop=[108..279]` within `[100..287]`, last row (`yellow`) scrolled and tapped → `focus=yellow`.
  - `360×580` Fri 08:30 drawer closed: 8 rows, `pop=[104..471]` within `[96..480]`, last row (`violet`) scrolled and tapped → `focus=violet`.
  - `360×580` Fri 08:30 drawer open: 8 rows, `pop=[104..269]` within `[96..278]`, last row (`violet`) scrolled and tapped → `focus=violet`.
  - `360×580` Fri 16:30 drawer open: 8 rows, `pop=[104..269]` within `[96..278]`, last row (`violet`) scrolled and tapped → `focus=violet`.
- Final V8.6.4 size: `1,038,403 B`, SHA-256: `2974bfd19aac0c679ee2fd96604d796c1085810af38d33c6f79baa96951ca01f`.
