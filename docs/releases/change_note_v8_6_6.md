# ACE Live Tracker V8.6.6: change note

## Files
- Base (untouched): /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_5.html: 1,042,493 B, SHA-256 56efb72331391a05345817259123f1e2f386d7cf738f5e4c6eb964db35b2a8d7 (checked again after the build)
- Output: /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_6.html: 1,047,339 B, SHA-256 8c558aca7520c34c22c4b50e0725ac94d7f51c5d209f6af99906f2ca8600746b
- Screenshots: /workspace/railmap_bot/releases/shots_v8_6_6/ (4 files, byte-identical to the V8.6.5 shots)
- Work and tests: /workspace/railmap_bot/work/v866/ (patch.py, verify.py, verify.txt, matrix.json, targeted.py, targeted.txt, diag.py, diag2.py, freq.py, probe.py, shots.py)

## Root cause of the ~5 s Shuttles scroll freeze and delayed jump (V8.6.5)
Nathan's recording was not on the box, so the analysis uses CoS's timeline and code/test evidence.

What was ruled out (measured headless, feeds aborted):
- Shuttle cards are not re-rendered by timers. In 16 s idle on the Shuttles tab, #shCardsList got 0 innerHTML writes and 0 child-list mutations (390x600 and 740x860). unifiedTick() runs tickMotion, tickShuttles, tickClockText; none of them call renderShuttlesTab(). renderShuttlesTab() only runs on tab switches, route selection, syncShuttles() and user taps. So an innerHTML rebuild during the swipes is not the cause here. It is still a real risk on a tap or selection, so it is guarded anyway (below).
- No scroll-snap, content-visibility, scroll-behavior or programmatic scrollTop on the Shuttles list. No CSS transition on drawer height.
- The 00:07-00:08 expansion is the phone drawer opening: on sheet the Shuttles tab starts as the collapsed "Live shuttles" capsule, and the open drawer shows Green, Violet, Orange, Gray (checked by script, matches the video). Opening schedules map.invalidateSize + fitAllShuttles 60 ms later, a one-off cost.

What caused it: the V8.6.5 touch guard.
1. Diagonal swipe killer. The guard locked an axis after 6 px with axis = |dx| > |dy| ? 'x' : 'y'. A thumb swipe that starts slightly more sideways than upward locks 'x'. With no horizontal scroller it then called preventDefault() on every later touchmove of that gesture, including the upward part. Reproduced: a diagonal-then-up swipe on the Shuttles list gives defaultPrevented flags 01111111111111 on V8.6.5 at 390x600, 360x580 and 844x390 (V8.6.4: all 0). On iOS Safari a cancelled touchmove stops native scrolling for the rest of that gesture, so the finger moves and the list does not. Three such swipes in a row leave the list still.
2. Start-relative direction. dy was measured from touchstart, so a small downward jitter at scrollTop 0 counted as "pulling down at the top" and cancelled the move. On a list that fits (fold, desk) this also cancels: V8.6.5 jitter-then-up and straight-up at 740x860 were cancelled on every move (correct for a non-overflowing list, but it shows the boundary logic).
3. Global non-passive touchmove on document (capture). Every touch frame anywhere on the page, including the map, had to wait for JS on the main thread before WebKit could decide the gesture. This adds latency and makes scroll start depend on main-thread timing, which fits "frozen, then jumps".
Why the list then "snapped": after cancelled gestures the scroll position never changed; the first gesture the guard did not cancel (a straighter swipe, or one starting after the previous gesture state reset) scrolled normally, which looks like a sudden jump. Headless Chromium does not reproduce the iOS part: it still scrolled CDP touch swipes even where the guard cancelled the synthetic touchmove. So the exact 5 s timing cannot be replayed here; a check on Nathan's iPhone Duo is still needed.

## Changes (vs V8.6.5)
Diff regions (V8.6.5 line numbers):
- Insert before line 5319 (renderRail): new drawer DOM-stability helper (44 lines).
- Lines 5359, 5364 (renderRail #gridwrap writes): wrap.innerHTML = ... -> setDrawerHtml(wrap, ...).
- Lines 6247, 6267 (renderShuttlesTab cards): cardsEl.innerHTML = ... -> setDrawerHtml(cardsEl, ...).
- Lines 6497-6544 (renderSchedulesTab): dirSeg, chipStrip and #scBody innerHTML writes -> setDrawerHtml(...).
- Lines 6787-6847: the V8.6.5 installTouchScrollGuard() replaced in place by the V8.6.6 guard. No V8.6.5 guard code left.
- CSS unchanged. No protected line touched.

Guard redesign:
- No document-level touchmove. Non-passive touchmove listeners are attached only to overlay roots: #rail, #sheet, header, #gpsBanner, #opsBanner, #tileOfflinePill, .skip-link, plus .sh-pick-pop when it is created (MutationObserver binds it). Nothing on document, window or #map.
- Scroll container found by explicit selector (.sh-scroll, .sh-cards, .grid-scroll, .sc-scroll, .sc-body, .gridwrap, .sc-matrix-wrap, .chip-strip, .sh-pick-pop, .sheet, .lg-body, .rail) and scrollHeight/clientHeight. No getComputedStyle walk.
- Vertical scrollers never lock an axis. preventDefault() only when: pulling down at scrollTop 0 and the finger is more than 8 px below the gesture start; pushing up at the bottom; or a clearly sideways drag (|dx| > 2|dy|) that has not moved vertically more than 8 px. In-bounds vertical and diagonal movement is never cancelled.
- Direction is incremental (lastY / lastX).
- A list that does not overflow, and non-scrolling chrome (headers, Hide, tab bar, top bar, banners, collapsed handles, pinned hub banner on fold/land/desk), cancels drags so the root cannot rubber-band.
- Drawer touch/scroll tracking for the DOM-stability helper uses passive capture listeners only.

Drawer DOM stability:
- setDrawerHtml(el, html) skips the write when the markup equals the last markup written to that element.
- While a finger is on #rail, #sheet or .sh-pick-pop, within 60 ms after touchend (so the tap's click runs on the original nodes), or within 160 ms after a drawer scroll (momentum), a changed write is held. Only the newest markup per element is kept, and it is applied by one timeout once the touch is over and scrolling has settled. The timeout is cleared before it is reset.
- Covers Shuttles cards, Trains grid, Schedules body, direction switch and route chips. Hub banner text uses textContent and is unchanged.

## Verification (Playwright + headless Chrome; non-file requests aborted except *.basemaps.cartocdn.com)
Static
- PASS V8.6.5 base untouched (1,042,493 B, SHA above)
- PASS protected lines byte-identical: ACE_ROUTE, ACE_SPEED_PROFILE, ACE_STATIONS, ACE_SHUTTLES, ACE_SHUTTLE_SHAPES, ACE_SHUTTLE_TRIPS, ACE_EMBEDDED_SCHEDULES, ACE_KEY, CARTO L.tileLayer line, both api.511.org feed lines
- PASS setInterval 2, clearInterval 2
- PASS zero backdrop-filter, no startViewTransition, no #6B7380, --muted #4B5563 present
- PASS zero external CDN script/link tags
- innerHTML occurrences 20 -> 13: drawer writes now go through the single drawerWrite() assignment; the markup strings are the same escaped ones as before (gridEsc), no new unescaped injection
- node syntax check of all inline scripts: OK
- 0 JS console/page errors at all 7 viewports and in chooser/regression runs

Regression suite (adapted from V8.6.5 verify.py): 471 passed, 0 failed
- 7 viewports: 390x600, 360x580 (sheet); 740x860, 768x1024, 821x1180 (fold); 844x390 (land); 1440x900 (desk)
- Surfaces: Shuttles header, Hide and collapsed handle, hub banner, route cards top/middle/bottom, Schedule pill, Shuttle Schedule scroll, tab bar, top bar, Trains drawer and handle, Schedules Trains, pinned switcher, map pan/zoom, chooser
- Pull down at top, push up past bottom, non-overflowing lists, horizontal swipes: cancelled; in-bounds swipes: not cancelled; map, root and tiles unchanged
- V8.6.4 regressions: max dot-to-route 0.63 px or less (<= 0.71), Shuttles subtitle "No shuttles running" / "Scheduled times", .sh-pick-pop chooser opens with the expected routes

Targeted V8.6.6 tests: 45 passed, 0 failed
- Listener instrumentation: V8.6.5 registered "touchmove on document passive=false". V8.6.6 registers non-passive touchmove only on .skip-link, header, #gpsBanner, #tileOfflinePill, #opsBanner, #rail, #sheet (plus .sh-pick-pop on demand). No document touchmove at all.
- Diagonal-then-up, jitter-down (2-4 px) then up, straight up, on overflowing lists at 390x600 and 360x580 (#shScroll) and 844x390 (#shCardsList): V8.6.6 defaultPrevented flags all 0 and real CDP touch swipes scrolled (scrollTop 0 -> 94-123). V8.6.5 diagonal flags were 01111111111111.
- Unchanged renderShuttlesTab()/unifiedTick(): 0 writes to #shCardsList. Changed render during an active touch on a card: nodes kept (same node, connected). unifiedTick()/renderRail() during the touch: nodes kept. After touchend: held update applied once. Update right after a scroll: held, then applied after settle (390x600; fold list fits, not applicable).
- Card tap selects route and tap again clears; Schedule pill opens the shuttle schedule.
- Schedules and Trains: unchanged renders skip writes; changed Schedules content during a touch is held and applied after touchend.

## Screenshots
- shots_v8_6_6/01_390x600_sheet_shuttles_drawer.png
- shots_v8_6_6/02_740x860_fold_shuttles_drawer.png
- shots_v8_6_6/03_390x600_sheet_trains_drawer.png
- shots_v8_6_6/04_740x860_fold_schedules_shuttles.png
All four are byte-identical to shots_v8_6_5 (no visual change intended).

## Limits
- Headless Chromium cannot reproduce iOS Safari pull-to-refresh or the iOS scroll-gesture timing. The root cause is shown by the cancelled-gesture evidence and code path; final confirmation needs Nathan's iPhone Duo.
