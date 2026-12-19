# ACE Live Tracker V8.6.7: change note

## Files
- Base (untouched): /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_6.html: 1,047,339 B, SHA-256 8c558aca7520c34c22c4b50e0725ac94d7f51c5d209f6af99906f2ca8600746b (checked again after the build)
- Output: /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_7.html: 1,053,314 B, SHA-256 8726955d92ff683e45d92e9568244547386ed22fc7f578470bd1ba767f713967 (re-spin; first V8.6.7 build was 1,053,259 B, ab0feace...53a7, kept at /workspace/railmap_bot/work/v867/v867_prespin_ab0feace.html)
- Screenshots: /workspace/railmap_bot/releases/shots_v8_6_7/ (5 files)
- Work and tests: /workspace/railmap_bot/work/v867/ (patch.py, verify.py + verify.txt, targeted.py + targeted.txt, new_tests.py + new_tests.txt, shots.py, debug scripts)

## Root causes
1. Stop dots: V8.6.6 drew every shuttle stop as an L.circleMarker with radius 3.2 and stroke 1.6, about 6 px across including the stroke, at every zoom. The invisible hit circle was radius 11 (22 px). Orange 824 route fit is zoom 11 on both 390x600 and 740x860, so the dots stayed tiny.
2. Stop-name card: the card is a Leaflet tooltip. Leaflet tooltips have `pointer-events: none`, and the stopTips pane also sets `pointer-events: none`, so a tap on the card landed on whatever was under it (the map, or a stop or shuttle dot). Reproduced on V8.6.6: with Orange 824 selected, tapping the open card changed the selection to Gray 822 (390x600), and on 740x860 it selected Gray and opened the Gray card. Separately, Leaflet closes a non-permanent tooltip on map `preclick`, before the map `click` handler runs, so the handler could not tell that a pinned card had been open.

## Changes (vs V8.6.6)
Diff: 127 lines added, 21 removed/modified. Base line numbers:
- CSS after line 1234: pinned stop card styles, row layout, 44x44 close button with focus ring.
- Lines 2857-2952 (stop tip and addShuttleStops): card content with close button, `permanent: true` tooltip, armStopTip(), stopTipPinned(), GPS banner added to the placeStopTip() blockers, stop size tables and syncStopDotSizes(), stops recorded in shuttleStopLayers, hit circle comment.
- Line 3313 applyShuttleFocus(): calls syncStopDotSizes().
- Line 3747 zoomend: calls syncStopDotSizes().
- Lines 3753-3755 map click: a pinned stop card is dismissed alone; sets stopTipDismissedClick.
- Lines 5334-5346 setDrawerHtml / drawerTouchBusy: B1 immediate flag.
- Line 5522 and lines 6724-6782: click-driven drawer renders wrapped in drawerClickPaint().
- Line 6717: phone Shuttles drawer map-click handler skips the click that only dismissed a stop card.
- Line 6939: B2 observer scope.
- No protected line touched.

### 1. Stop dots
- Size depends on zoom and on route selection. Updated on zoomend and when the route focus changes, by setRadius/setStyle in place. No DOM rebuild, no timer.
- Selected route (and shared stops that serve it): larger, heavier stroke. Other routes while one is selected stay at the old size (radius 3.2) and are faded to 15% as before.
- Overview (no route selected): slightly larger than V8.6.6.
- Hit target: radius 22 (44 px) on the selected route, radius 14 (28 px) otherwise. Selected-route hit circles are brought to the front of the SVG so a tap near a selected stop names that stop.
- Live shuttle dots are Leaflet markers in the marker pane (z 600), above the shuttles pane (z 350), so the larger stop hit areas cannot take taps from live dots. Checked by script.

| View | Zoom | Selected-route dot radius / stroke | Visible diameter (incl. stroke) | Hit radius |
|---|---|---|---|---|
| V8.6.6 any | any | 3.2 / 1.6 | 6 px | 11 (22 px) |
| Overview, all routes | <= 12 | 3.6 / 1.8 | 9 px | 14 (28 px) |
| Overview, all routes | 13-14 | 4.4 / 2 | 10.8 px | 14 |
| Overview, all routes | >= 15 | 5.2 / 2.2 | 12.6 px | 14 |
| Orange 824 route fit | 11 | 4.2 / 2.0 | 10.4 px | 22 (44 px) |
| Selected route | 12 | 5.0 / 2.2 | 12.2 px | 22 |
| Selected route | 13-14 | 6.5 / 2.6 | 15.6 px | 22 |
| Selected route | 15 | 7.5 / 2.8 | 17.8 px | 22 |
| Selected route | >= 16 | 8.5 / 3 | 20 px | 22 |

Measured on 390x600 and 740x860: same values on both.

### 2. Stop-name card
- A pinned card gets pointer events (`stop-tip-pinned`), plus disableClickPropagation, disableScrollPropagation, and stopPropagation on click, dblclick, pointerdown/up, touchend, mousedown/up. A drag on the card is stopped and cancelled, so it does not pan the map. Hover labels stay pointer-transparent.
- Tapping the card body keeps it open and changes nothing else.
- New close button, 44x44, aria-label "Close stop name", visible focus ring. It closes only the card.
- Tooltip is `permanent: true`, so Leaflet no longer closes it on preclick. A tap on the empty map while a pinned card is open closes only the card and keeps the selected route, drawer state, zoom and center. The next map tap keeps the old behaviour.
- Esc still closes the pinned card (unchanged order).
- placeStopTip() also treats the GPS banner as a blocker, so a card near the top moves below it instead of hiding under it.

### 3. Review polish
- B1: drawerClickPaint(fn) marks click-driven renders (Trains direction switch, Shuttles cards, All 8, Schedules mode, direction, route chips, Gray line, matrix rows). They skip only the 60 ms grace after touchend. A finger still down, or a drawer still scrolling, still holds the write. A tap leaves its own background render pending; the click render now replaces that pending markup and paints at once. Background and timer renders keep the V8.6.6 deferral.
- B2: the .sh-pick-pop MutationObserver now watches map.getContainer() with { childList: true } only. .sh-pick-pop is appended directly to the map container (checked).

## Verification (Playwright + headless Chrome; non-file requests aborted except *.basemaps.cartocdn.com)
Static
- PASS V8.6.6 base untouched (1,047,339 B, SHA above)
- PASS protected lines byte-identical: ACE_ROUTE, ACE_SPEED_PROFILE, ACE_STATIONS, ACE_SHUTTLES, ACE_SHUTTLE_SHAPES, ACE_SHUTTLE_TRIPS, ACE_EMBEDDED_SCHEDULES, ACE_KEY, CARTO tile line, both api.511.org feed lines
- PASS setInterval 2 / clearInterval 2; zero backdrop-filter declarations (3 comment mentions, same as base); no startViewTransition; no #6B7380; --muted #4B5563; zero external CDN tags
- node syntax check of inline scripts: OK
- New card content is built with DOM nodes and textContent; close glyph written as \u00d7

Regression suite (V8.6.6 verify.py, base switched to V8.6.6): 471 passed, 0 failed
- 7 viewports: 390x600, 360x580, 740x860, 768x1024, 821x1180, 844x390, 1440x900; 0 JS errors
- Touch/scroll matrix, pull-to-refresh boundaries, dot-to-route, Shuttles subtitle, .sh-pick-pop chooser

Targeted V8.6.6 tests (re-run): 45 passed, 0 failed
- No document touchmove; diagonal and jitter swipes not cancelled; active-touch DOM stability on Shuttles, Schedules, Trains

New V8.6.7 tests (390x600 sheet, 740x860 fold): 72 passed, 0 failed
- Orange 824 route fit z11: stop diameter 10.4 px (V8.6.6 6 px), z12 12.2 px, hit 44 px; grows with zoom to 20 px at z16+
- F1: Schedules -> Shuttles, tap PM then AM twice on each viewport: direction and pressed button switch, schedule body changes within the click, 0 JS errors. The same test on the first V8.6.7 build fails with "sb is not defined" (16 failures), so it catches the regression.
- Shoreline & Pear card opens by tapping the stop
- Touch tap and mouse click on the card body: Orange stays selected, zoom and center unchanged, drawer state unchanged, card stays open
- Close button (44x44) and Esc: card closes, Orange stays selected, zoom/center/drawer unchanged
- Mouse click on empty map with card open: only the card closes
- Drag on the card: map center unchanged
- Centre of every live shuttle dot hits the live dot, overview and Orange selected
- B1: Violet card touch tap paints the active state within the click (before the next microtask); background render within 60 ms of touchend still deferred; finger down still holds a click render
- B2: observer on map container, childList only; pan produced 0 direct-child mutations (subtree saw 41 / 4); chooser opened as a direct child of the map container and got the touch guard

## Screenshots
- shots_v8_6_7/01_390x600_sheet_orange824_routefit.png
- shots_v8_6_7/02_390x600_sheet_orange824_street_stopcard.png (Shoreline & Pear card, z15)
- shots_v8_6_7/03_740x860_fold_orange824_routefit.png
- shots_v8_6_7/04_740x860_fold_orange824_stopcard.png (Shoreline & Pear card, z15)
- shots_v8_6_7/05_390x600_sheet_shuttles_overview.png

## Limits
- The Mountain View loop of Orange 824 is a tight cluster of stops at route-fit zoom; the larger dots overlap there. Still readable as stops, but denser than before.
- Shoreline & Pear sits in that cluster at route fit, so the card tests zoom in to z15 first.
- Headless tests use a frozen clock. Leaflet treats two touch clicks as a double tap when Date.now() does not advance, so a touch tap on the empty map after a stop tap zoomed in one level in the test only. Mouse clicks were used for that check. Real-device check on the iPhone Duo is still needed.

## Re-spin (CoS ask-wvw4lz)
- F1 (Code Reviewer): the B1 edit had dropped `const sb = ev.target.closest('button[data-sd]');` from the #scDirSeg click handler, so tapping PM or AM on Schedules -> Shuttles threw `ReferenceError: sb is not defined`. The line is restored just before `if (sb)`; the B1 drawerClickPaint() wrapper is kept.
- Visual polish (Web Designer): selected-route stop dots softened at z <= 11 to radius 4.2 / stroke 2.0 (10.4 px) and at z 12 to radius 5.0 / stroke 2.2 (12.2 px). z13+ sizes and the 44 px hit target are unchanged.
- Only these two lines differ from the first V8.6.7 build.
- Re-run: static/protected/hygiene PASS, regression 471/0, V8.6.6 targeted 45/0, new tests 72/0, 0 JS errors.
- Screenshots 01-05 re-captured; 01 and 03 show the softer route-fit dots.
