# ACE Live Tracker V8.6.5: change note

## Files
- Base (untouched): /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_4.html: 1,038,403 B, SHA-256 2974bfd19aac0c679ee2fd96604d796c1085810af38d33c6f79baa96951ca01f (checked again after the build)
- Output: /workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_6_5.html: 1,042,493 B, SHA-256 56efb72331391a05345817259123f1e2f386d7cf738f5e4c6eb964db35b2a8d7
- Screenshots: /workspace/railmap_bot/releases/shots_v8_6_5/
- Work and tests: /workspace/railmap_bot/work/v865/ (verify.py, gest.py, verify.txt, matrix.json)

## Root cause (V8.6.4)
1. html, body had overflow: visible and overscroll-behavior: auto. Nothing stopped the document root from rubber-banding. On iOS Safari, a downward drag that the inner scroller cannot use (at scrollTop 0, on a list that fits, or on a header or tab bar) chains to the root. That moves the whole page, starts pull-to-refresh, shifts the map tiles, and on release reloads the page to the default Trains tab.
2. overscroll-behavior: contain was only on .sc-scroll, .grid-scroll and the sheet-only .sh-scroll. On fold, land and desk, .sh-scroll is display: contents, so the Shuttles list scrolls in .sh-cards, which had overscroll-behavior: auto. .rail is overflow: auto on fold, land and desk and had no containment either.
3. No touch boundary guard existed. iOS Safari ignores CSS overscroll-behavior for pull-to-refresh when the drag starts on non-scrolling chrome or at a scroll boundary, so CSS alone cannot fix this.
4. Upward swipes "bleeding to the map" came from the same root rubber-band and snap-back. The drawers are siblings of #map, not children, so their touches do not reach Leaflet directly. The overlapping-route chooser .sh-pick-pop is inside the map container; it already had disableScrollPropagation.

## Changes (additions only: 77 lines added, 0 removed or modified)
CSS (new block before the head breakpoint </style>, inserted after V8.6.4 line 746):
- html, body { overflow: hidden; overscroll-behavior: none; }. body is not position: fixed, so 100dvh, env(safe-area-inset-*) and Leaflet sizing are unchanged. Checked in all 4 modes.
- overscroll-behavior: contain on .sh-scroll, .sh-cards, .grid-scroll, .sc-scroll, .sc-body, .sh-pick-pop, .sheet, .rail, in every layout mode.
- touch-action: pan-y on .sh-scroll, .sh-cards, .grid-scroll, .sc-scroll, .sh-pick-pop, .sheet. pan-x pan-y plus overscroll-behavior: contain on .gridwrap, .sc-matrix-wrap, .chip-strip. None of these scroll horizontally today (checked by script).
- touch-action: manipulation on non-scrolling chrome: .topbar, #gpsBanner, .tab-nav, the Trains and Shuttles handles, .sh-head, .sc-pinned, .rail-collapse. It is not set on any container that holds a scroller.

JS (new installTouchScrollGuard() IIFE before the final </script>):
- Capture-phase touchstart (passive) records the start point and the nearest vertical and horizontal scrollable ancestor inside the overlay. Overlays are #rail, #sheet, header, #gpsBanner, #opsBanner, #tileOfflinePill, .sh-pick-pop, .skip-link. Touches that start on #map, apart from .sh-pick-pop, are ignored, so map pan and pinch are untouched. Multi-touch is ignored.
- Capture-phase touchmove (passive: false) locks the axis after 6 px of movement.
  - Vertical: preventDefault() when there is no vertical scroller (header, handle, tab bar, pinned banner). Also when pulling down at scrollTop <= 0, or pushing up at the bottom.
  - Horizontal: preventDefault() when there is no horizontal scroller, or at its left or right edge.
- In-bounds native scrolling is never cancelled. touchstart is never cancelled, so taps and clicks work. touchend and touchcancel reset the gesture.
- No stopPropagation was added. Overlay touches do not bubble into #map, because the overlays are siblings of the map or already call disableScrollPropagation. Leaving propagation alone keeps existing handlers working.

## Verification (Playwright + headless Chrome, all non-file requests aborted except *.basemaps.cartocdn.com)
Gestures are cancelable synthetic TouchEvent sequences. defaultPrevented on the last touchmove shows whether the browser default (root rubber-band or pull-to-refresh) is blocked. Real touch drags go through CDP Input.dispatchTouchEvent to confirm native scrolling and map pan. Headless Chromium cannot show iOS pull-to-refresh itself, so a final check on Nathan's iPhone Duo is still needed.

Static and regression
  PASS v8_6_4 base untouched (1038403 B)
  PASS protected ACE_ROUTE: 1 line(s) identical
  PASS protected ACE_SPEED_PROFILE: 1 line(s) identical
  PASS protected ACE_STATIONS: 1 line(s) identical
  PASS protected ACE_SHUTTLES: 1 line(s) identical
  PASS protected ACE_SHUTTLE_SHAPES: 1 line(s) identical
  PASS protected ACE_SHUTTLE_TRIPS: 1 line(s) identical
  PASS protected ACE_EMBEDDED_SCHEDULES: 1 line(s) identical
  PASS protected ACE_KEY: 1 line(s) identical
  PASS protected CARTO tile: 1 line(s) identical
  PASS protected feed URL: 2 line(s) identical
  PASS diff is additions only: 77 lines added, 0 removed
  PASS setInterval count 2
  PASS zero backdrop-filter declarations
  PASS absent startViewTransition
  PASS absent #6B7380
  PASS innerHTML count unchanged (20)
  PASS zero external CDN script/link tags
  PASS 390x600 sheet: data-ui=sheet
  PASS 390x600 sheet: html/body overflow hidden/hidden, overscroll-behavior none, body position static
  PASS 390x600 sheet: 0 JS errors []
  PASS 360x580 sheet: data-ui=sheet
  PASS 360x580 sheet: html/body overflow hidden/hidden, overscroll-behavior none, body position static
  PASS 360x580 sheet: 0 JS errors []
  PASS 740x860 fold: data-ui=fold
  PASS 740x860 fold: html/body overflow hidden/hidden, overscroll-behavior none, body position static
  PASS 740x860 fold: 0 JS errors []
  PASS 768x1024 fold: data-ui=fold
  PASS 768x1024 fold: html/body overflow hidden/hidden, overscroll-behavior none, body position static
  PASS 768x1024 fold: 0 JS errors []
  PASS 821x1180 fold: data-ui=fold
  PASS 821x1180 fold: html/body overflow hidden/hidden, overscroll-behavior none, body position static
  PASS 821x1180 fold: 0 JS errors []
  PASS 844x390 land: data-ui=land
  PASS 844x390 land: html/body overflow hidden/hidden, overscroll-behavior none, body position static
  PASS 844x390 land: 0 JS errors []
  PASS 1440x900 desk: data-ui=desk
  PASS 1440x900 desk: html/body overflow hidden/hidden, overscroll-behavior none, body position static
  PASS 1440x900 desk: 0 JS errors []
  PASS 390x600 sheet chooser 16:30: 0 JS errors []
  PASS 390x600 sheet chooser 8:30: 0 JS errors []
  PASS 390x600 sheet standalone: 0 JS errors []
  PASS 360x580 sheet chooser 16:30: 0 JS errors []
  PASS 360x580 sheet chooser 8:30: 0 JS errors []
  PASS 360x580 sheet standalone: 0 JS errors []
  PASS 740x860 fold chooser 16:30: 0 JS errors []
  PASS 740x860 fold chooser 8:30: 0 JS errors []
  PASS 740x860 fold standalone: 0 JS errors []
  PASS 768x1024 fold chooser 16:30: 0 JS errors []
  PASS 768x1024 fold chooser 8:30: 0 JS errors []
  PASS 768x1024 fold standalone: 0 JS errors []
  PASS 390x600 21:15: max dot-to-route 0 px (8 dots), zoom 10 0 px (8 dots)
  PASS 390x600 21:15: Shuttles subtitle 'No shuttles running'
  PASS 390x600 21:15: after Home max dot-to-route 0 px
  PASS 390x600 21:15: 0 JS errors []
  PASS 390x600 15:20: max dot-to-route 0.63 px (8 dots), zoom 10 0.56 px (8 dots)
  PASS 390x600 15:20: Shuttles subtitle 'Scheduled times'
  PASS 390x600 15:20: after Home max dot-to-route 0.63 px
  PASS 390x600 15:20: 0 JS errors []
  PASS 740x860 21:15: max dot-to-route 0 px (8 dots), zoom 10 0 px (8 dots)
  PASS 740x860 21:15: Shuttles subtitle 'No shuttles running'
  PASS 740x860 21:15: after Home max dot-to-route 0 px
  PASS 740x860 21:15: 0 JS errors []
  PASS 740x860 15:20: max dot-to-route 0.56 px (8 dots), zoom 10 0.56 px (8 dots)
  PASS 740x860 15:20: Shuttles subtitle 'Scheduled times'
  PASS 740x860 15:20: after Home max dot-to-route 0.56 px
  PASS 740x860 15:20: 0 JS errors []
  PASS 1440x900 21:15: max dot-to-route 0 px (8 dots), zoom 10 0 px (8 dots)
  PASS 1440x900 21:15: Shuttles subtitle 'No shuttles running'
  PASS 1440x900 21:15: after Home max dot-to-route 0 px
  PASS 1440x900 21:15: 0 JS errors []
  PASS 1440x900 15:20: max dot-to-route 0.45 px (8 dots), zoom 10 0.56 px (8 dots)
  PASS 1440x900 15:20: Shuttles subtitle 'Scheduled times'
  PASS 1440x900 15:20: after Home max dot-to-route 0.45 px
  PASS 1440x900 15:20: 0 JS errors []

Result: 473 passed, 0 failed. The matrix has 400 rows: 398 PASS and 2 N/A. Viewports: 390x600 and 360x580 (sheet), 740x860, 768x1024 and 821x1180 (fold), 844x390 (land), 1440x900 (desk). Every gesture row also checks that map.getCenter(), map.getZoom(), window.scrollY, documentElement.scrollTop and the Leaflet map-pane and tile-container transforms are unchanged.

Note: a synthetic touchmove on #map is defaultPrevented in V8.6.4 as well, because Leaflet cancels map touchmoves itself. So map pan is checked with a real CDP touch drag, which moves the center in every viewport.

### Pass/fail matrix: all surfaces, all viewports
| Viewport | Surface | Action | Result | Detail |
|---|---|---|---|---|
| 390x600 sheet | 1 Shuttles header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 390x600 sheet | 1 Shuttles header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 390x600 sheet | 1 Shuttles header | wheel | PASS | map unchanged=True |
| 390x600 sheet | 1 Hide ▾ button | drag down | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 1 Hide ▾ button | drag up | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 1 Hide ▾ / handle | tap Hide ▾ then tap handle | PASS | Hide collapsed=True, handle reopened=True |
| 390x600 sheet | 1 collapsed Shuttles handle | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#shHandle |
| 390x600 sheet | 1 collapsed Shuttles handle | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#shHandle |
| 390x600 sheet | 1 collapsed Shuttles handle | wheel | PASS | map unchanged=True |
| 390x600 sheet | 1 collapsed Shuttles handle | tap expands | PASS | drawer open after tap |
| 390x600 sheet | 2 Hub banner "No more shuttle waves today" | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=#shHubTitle, overflow=True |
| 390x600 sheet | 2 Hub banner "No more shuttle waves today" | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 390x600 sheet | 2 Hub banner "No more shuttle waves today" | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=173, map/root unchanged=True |
| 390x600 sheet | 2 Hub banner "No more shuttle waves today" | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 2 Hub banner "No more shuttle waves today" | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 390x600 sheet | 2 Hub banner "No more shuttle waves today" | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 390x600 sheet | 3 Route cards (top card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 390x600 sheet | 3 Route cards (top card) | swipe up | PASS | prevented=False (expected False, overflow=True), map/root unchanged=True |
| 390x600 sheet | 3 Route cards (top card) | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 3 Route cards (top card) | pull down while scrolled allowed | PASS | prevented=False, map/root unchanged=True |
| 390x600 sheet | 3 Route cards (top card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 3 Route cards (middle card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 390x600 sheet | 3 Route cards (middle card) | swipe up | PASS | prevented=False (expected False, overflow=True), map/root unchanged=True |
| 390x600 sheet | 3 Route cards (middle card) | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 3 Route cards (middle card) | pull down while scrolled allowed | PASS | prevented=False, map/root unchanged=True |
| 390x600 sheet | 3 Route cards (middle card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 3 Route cards (bottom card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 390x600 sheet | 3 Route cards (bottom card) | swipe up | PASS | prevented=False (expected False, overflow=True), map/root unchanged=True |
| 390x600 sheet | 3 Route cards (bottom card) | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 3 Route cards (bottom card) | pull down while scrolled allowed | PASS | prevented=False, map/root unchanged=True |
| 390x600 sheet | 3 Route cards (bottom card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 3 Route cards | native touch swipe up scrolls the list | PASS | scrollTop 0 -> 105, map/root unchanged=True |
| 390x600 sheet | 4 Schedule › pill | tap opens shuttle schedule | PASS | tab=schedules, mode=Shuttles |
| 390x600 sheet | 4 Shuttle schedule #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=#scBody, overflow=True |
| 390x600 sheet | 4 Shuttle schedule #scScroll | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 390x600 sheet | 4 Shuttle schedule #scScroll | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=86, map/root unchanged=True |
| 390x600 sheet | 4 Shuttle schedule #scScroll | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 4 Shuttle schedule #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 390x600 sheet | 4 Shuttle schedule #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 390x600 sheet | 5 Tab bar #primaryNav | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=svg |
| 390x600 sheet | 5 Tab bar #primaryNav | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=svg |
| 390x600 sheet | 5 Tab bar #primaryNav | wheel | PASS | map unchanged=True |
| 390x600 sheet | 5 Tab bar | tap switches tabs | PASS | trains -> schedules -> shuttles |
| 390x600 sheet | Top bar header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#topTitle |
| 390x600 sheet | Top bar header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#topTitle |
| 390x600 sheet | Top bar header | wheel | PASS | map unchanged=True |
| 390x600 sheet | Trains drawer header #railHandle | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#railHandleSum |
| 390x600 sheet | Trains drawer header #railHandle | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#railHandleSum |
| 390x600 sheet | Trains drawer header #railHandle | wheel | PASS | map unchanged=True |
| 390x600 sheet | Trains #gridScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=.ico, overflow=True |
| 390x600 sheet | Trains #gridScroll | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 390x600 sheet | Trains #gridScroll | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=52, map/root unchanged=True |
| 390x600 sheet | Trains #gridScroll | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | Trains #gridScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 390x600 sheet | Trains #gridScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 390x600 sheet | Trains Hide ▾ | tap collapses | PASS | rail-open removed |
| 390x600 sheet | Collapsed Trains handle | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#railHandleBadge |
| 390x600 sheet | Collapsed Trains handle | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#railHandleBadge |
| 390x600 sheet | Collapsed Trains handle | wheel | PASS | map unchanged=True |
| 390x600 sheet | Schedules → Trains #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TD, overflow=True |
| 390x600 sheet | Schedules → Trains #scScroll | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 390x600 sheet | Schedules → Trains #scScroll | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=68, map/root unchanged=True |
| 390x600 sheet | Schedules → Trains #scScroll | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | Schedules → Trains #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 390x600 sheet | Schedules → Trains #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 390x600 sheet | Schedules pinned switcher | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 390x600 sheet | Schedules pinned switcher | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 390x600 sheet | Schedules pinned switcher | wheel | PASS | map unchanged=True |
| 390x600 sheet | 6 Map area | drag on map not cancelled + native touch drag pans | PASS | native touch pan moved center=True (synthetic touchmove defaultPrevented=True, same as V8.6.4 baseline where Leaflet itself cancels map touchmove) |
| 390x600 sheet | 6 Map area | wheel zoom on map still works | PASS | zoom 11 -> 14 |
| 360x580 sheet | 1 Shuttles header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 360x580 sheet | 1 Shuttles header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 360x580 sheet | 1 Shuttles header | wheel | PASS | map unchanged=True |
| 360x580 sheet | 1 Hide ▾ button | drag down | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 1 Hide ▾ button | drag up | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 1 Hide ▾ / handle | tap Hide ▾ then tap handle | PASS | Hide collapsed=True, handle reopened=True |
| 360x580 sheet | 1 collapsed Shuttles handle | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#shHandle |
| 360x580 sheet | 1 collapsed Shuttles handle | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#shHandle |
| 360x580 sheet | 1 collapsed Shuttles handle | wheel | PASS | map unchanged=True |
| 360x580 sheet | 1 collapsed Shuttles handle | tap expands | PASS | drawer open after tap |
| 360x580 sheet | 2 Hub banner "No more shuttle waves today" | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=#shHubTitle, overflow=True |
| 360x580 sheet | 2 Hub banner "No more shuttle waves today" | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 360x580 sheet | 2 Hub banner "No more shuttle waves today" | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=178, map/root unchanged=True |
| 360x580 sheet | 2 Hub banner "No more shuttle waves today" | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 2 Hub banner "No more shuttle waves today" | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 360x580 sheet | 2 Hub banner "No more shuttle waves today" | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 360x580 sheet | 3 Route cards (top card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 360x580 sheet | 3 Route cards (top card) | swipe up | PASS | prevented=False (expected False, overflow=True), map/root unchanged=True |
| 360x580 sheet | 3 Route cards (top card) | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 3 Route cards (top card) | pull down while scrolled allowed | PASS | prevented=False, map/root unchanged=True |
| 360x580 sheet | 3 Route cards (top card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 3 Route cards (middle card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 360x580 sheet | 3 Route cards (middle card) | swipe up | PASS | prevented=False (expected False, overflow=True), map/root unchanged=True |
| 360x580 sheet | 3 Route cards (middle card) | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 3 Route cards (middle card) | pull down while scrolled allowed | PASS | prevented=False, map/root unchanged=True |
| 360x580 sheet | 3 Route cards (middle card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 3 Route cards (bottom card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 360x580 sheet | 3 Route cards (bottom card) | swipe up | PASS | prevented=False (expected False, overflow=True), map/root unchanged=True |
| 360x580 sheet | 3 Route cards (bottom card) | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 3 Route cards (bottom card) | pull down while scrolled allowed | PASS | prevented=False, map/root unchanged=True |
| 360x580 sheet | 3 Route cards (bottom card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 3 Route cards | native touch swipe up scrolls the list | PASS | scrollTop 0 -> 106, map/root unchanged=True |
| 360x580 sheet | 4 Schedule › pill | tap opens shuttle schedule | PASS | tab=schedules, mode=Shuttles |
| 360x580 sheet | 4 Shuttle schedule #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=.sc-controls, overflow=True |
| 360x580 sheet | 4 Shuttle schedule #scScroll | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 360x580 sheet | 4 Shuttle schedule #scScroll | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=104, map/root unchanged=True |
| 360x580 sheet | 4 Shuttle schedule #scScroll | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 4 Shuttle schedule #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 360x580 sheet | 4 Shuttle schedule #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 360x580 sheet | 5 Tab bar #primaryNav | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=svg |
| 360x580 sheet | 5 Tab bar #primaryNav | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=svg |
| 360x580 sheet | 5 Tab bar #primaryNav | wheel | PASS | map unchanged=True |
| 360x580 sheet | 5 Tab bar | tap switches tabs | PASS | trains -> schedules -> shuttles |
| 360x580 sheet | Top bar header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#topTitle |
| 360x580 sheet | Top bar header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#topTitle |
| 360x580 sheet | Top bar header | wheel | PASS | map unchanged=True |
| 360x580 sheet | Trains drawer header #railHandle | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#railHandleSum |
| 360x580 sheet | Trains drawer header #railHandle | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#railHandleSum |
| 360x580 sheet | Trains drawer header #railHandle | wheel | PASS | map unchanged=True |
| 360x580 sheet | Trains #gridScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=.ico, overflow=True |
| 360x580 sheet | Trains #gridScroll | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 360x580 sheet | Trains #gridScroll | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=62, map/root unchanged=True |
| 360x580 sheet | Trains #gridScroll | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | Trains #gridScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 360x580 sheet | Trains #gridScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 360x580 sheet | Trains Hide ▾ | tap collapses | PASS | rail-open removed |
| 360x580 sheet | Collapsed Trains handle | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#railHandleBadge |
| 360x580 sheet | Collapsed Trains handle | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#railHandleBadge |
| 360x580 sheet | Collapsed Trains handle | wheel | PASS | map unchanged=True |
| 360x580 sheet | Schedules → Trains #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TD, overflow=True |
| 360x580 sheet | Schedules → Trains #scScroll | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 360x580 sheet | Schedules → Trains #scScroll | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=78, map/root unchanged=True |
| 360x580 sheet | Schedules → Trains #scScroll | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | Schedules → Trains #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 360x580 sheet | Schedules → Trains #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 360x580 sheet | Schedules pinned switcher | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 360x580 sheet | Schedules pinned switcher | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 360x580 sheet | Schedules pinned switcher | wheel | PASS | map unchanged=True |
| 360x580 sheet | 6 Map area | drag on map not cancelled + native touch drag pans | PASS | native touch pan moved center=True (synthetic touchmove defaultPrevented=True, same as V8.6.4 baseline where Leaflet itself cancels map touchmove) |
| 360x580 sheet | 6 Map area | wheel zoom on map still works | PASS | zoom 10 -> 13 |
| 740x860 fold | 1 Shuttles header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 740x860 fold | 1 Shuttles header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 740x860 fold | 1 Shuttles header | wheel | PASS | map unchanged=True |
| 740x860 fold | 1 Hide ▾ button | tap/drag | N/A | Hide ▾ and collapsed handle exist only in sheet mode; fold panel always open, header tested above |
| 740x860 fold | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in fold) | swipe down | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 740x860 fold | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in fold) | swipe up | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 740x860 fold | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in fold) | horizontal swipe | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 740x860 fold | 2 Hub banner "No more shuttle waves today" | tap | PASS | map unchanged=True, tab stays shuttles |
| 740x860 fold | 3 Route cards (top card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 740x860 fold | 3 Route cards (top card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 740x860 fold | 3 Route cards (top card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 740x860 fold | 3 Route cards (middle card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 740x860 fold | 3 Route cards (middle card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 740x860 fold | 3 Route cards (middle card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 740x860 fold | 3 Route cards (bottom card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 740x860 fold | 3 Route cards (bottom card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 740x860 fold | 3 Route cards (bottom card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 740x860 fold | 4 Schedule › pill | tap opens shuttle schedule | PASS | tab=schedules, mode=Shuttles |
| 740x860 fold | 4 Shuttle schedule #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TH, overflow=False |
| 740x860 fold | 4 Shuttle schedule #scScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=734 ch=734 |
| 740x860 fold | 4 Shuttle schedule #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 740x860 fold | 4 Shuttle schedule #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 740x860 fold | 5 Tab bar #primaryNav | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=SPAN |
| 740x860 fold | 5 Tab bar #primaryNav | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=SPAN |
| 740x860 fold | 5 Tab bar #primaryNav | wheel | PASS | map unchanged=True |
| 740x860 fold | 5 Tab bar | tap switches tabs | PASS | trains -> schedules -> shuttles |
| 740x860 fold | Top bar header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#topTitle |
| 740x860 fold | Top bar header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#topTitle |
| 740x860 fold | Top bar header | wheel | PASS | map unchanged=True |
| 740x860 fold | Trains #gridScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=#gridScroll, overflow=False |
| 740x860 fold | Trains #gridScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=735 ch=735 |
| 740x860 fold | Trains #gridScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 740x860 fold | Trains #gridScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 740x860 fold | Schedules → Trains #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TD, overflow=False |
| 740x860 fold | Schedules → Trains #scScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=734 ch=734 |
| 740x860 fold | Schedules → Trains #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 740x860 fold | Schedules → Trains #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 740x860 fold | Schedules pinned switcher | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 740x860 fold | Schedules pinned switcher | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 740x860 fold | Schedules pinned switcher | wheel | PASS | map unchanged=True |
| 740x860 fold | 6 Map area | drag on map not cancelled + native touch drag pans | PASS | native touch pan moved center=True (synthetic touchmove defaultPrevented=True, same as V8.6.4 baseline where Leaflet itself cancels map touchmove) |
| 740x860 fold | 6 Map area | wheel zoom on map still works | PASS | zoom 10 -> 13 |
| 768x1024 fold | 1 Shuttles header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 768x1024 fold | 1 Shuttles header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 768x1024 fold | 1 Shuttles header | wheel | PASS | map unchanged=True |
| 768x1024 fold | 1 Hide ▾ button | tap/drag | N/A | Hide ▾ and collapsed handle exist only in sheet mode; fold panel always open, header tested above |
| 768x1024 fold | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in fold) | swipe down | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 768x1024 fold | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in fold) | swipe up | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 768x1024 fold | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in fold) | horizontal swipe | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 768x1024 fold | 2 Hub banner "No more shuttle waves today" | tap | PASS | map unchanged=True, tab stays shuttles |
| 768x1024 fold | 3 Route cards (top card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 768x1024 fold | 3 Route cards (top card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 768x1024 fold | 3 Route cards (top card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 768x1024 fold | 3 Route cards (middle card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 768x1024 fold | 3 Route cards (middle card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 768x1024 fold | 3 Route cards (middle card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 768x1024 fold | 3 Route cards (bottom card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 768x1024 fold | 3 Route cards (bottom card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 768x1024 fold | 3 Route cards (bottom card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 768x1024 fold | 4 Schedule › pill | tap opens shuttle schedule | PASS | tab=schedules, mode=Shuttles |
| 768x1024 fold | 4 Shuttle schedule #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TH, overflow=False |
| 768x1024 fold | 4 Shuttle schedule #scScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=898 ch=898 |
| 768x1024 fold | 4 Shuttle schedule #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 768x1024 fold | 4 Shuttle schedule #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 768x1024 fold | 5 Tab bar #primaryNav | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=SPAN |
| 768x1024 fold | 5 Tab bar #primaryNav | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=SPAN |
| 768x1024 fold | 5 Tab bar #primaryNav | wheel | PASS | map unchanged=True |
| 768x1024 fold | 5 Tab bar | tap switches tabs | PASS | trains -> schedules -> shuttles |
| 768x1024 fold | Top bar header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#topTitle |
| 768x1024 fold | Top bar header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#topTitle |
| 768x1024 fold | Top bar header | wheel | PASS | map unchanged=True |
| 768x1024 fold | Trains #gridScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=#gridScroll, overflow=False |
| 768x1024 fold | Trains #gridScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=899 ch=899 |
| 768x1024 fold | Trains #gridScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 768x1024 fold | Trains #gridScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 768x1024 fold | Schedules → Trains #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TD, overflow=False |
| 768x1024 fold | Schedules → Trains #scScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=898 ch=898 |
| 768x1024 fold | Schedules → Trains #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 768x1024 fold | Schedules → Trains #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 768x1024 fold | Schedules pinned switcher | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 768x1024 fold | Schedules pinned switcher | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 768x1024 fold | Schedules pinned switcher | wheel | PASS | map unchanged=True |
| 768x1024 fold | 6 Map area | drag on map not cancelled + native touch drag pans | PASS | native touch pan moved center=True (synthetic touchmove defaultPrevented=True, same as V8.6.4 baseline where Leaflet itself cancels map touchmove) |
| 768x1024 fold | 6 Map area | wheel zoom on map still works | PASS | zoom 10 -> 13 |
| 821x1180 fold | 1 Shuttles header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 821x1180 fold | 1 Shuttles header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 821x1180 fold | 1 Shuttles header | wheel | PASS | map unchanged=True |
| 821x1180 fold | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in fold) | swipe down | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 821x1180 fold | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in fold) | swipe up | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 821x1180 fold | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in fold) | horizontal swipe | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 821x1180 fold | 2 Hub banner "No more shuttle waves today" | tap | PASS | map unchanged=True, tab stays shuttles |
| 821x1180 fold | 3 Route cards (top card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 821x1180 fold | 3 Route cards (top card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 821x1180 fold | 3 Route cards (top card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 821x1180 fold | 3 Route cards (middle card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 821x1180 fold | 3 Route cards (middle card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 821x1180 fold | 3 Route cards (middle card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 821x1180 fold | 3 Route cards (bottom card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 821x1180 fold | 3 Route cards (bottom card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 821x1180 fold | 3 Route cards (bottom card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 821x1180 fold | 4 Schedule › pill | tap opens shuttle schedule | PASS | tab=schedules, mode=Shuttles |
| 821x1180 fold | 4 Shuttle schedule #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TH, overflow=False |
| 821x1180 fold | 4 Shuttle schedule #scScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=1054 ch=1054 |
| 821x1180 fold | 4 Shuttle schedule #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 821x1180 fold | 4 Shuttle schedule #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 821x1180 fold | 5 Tab bar #primaryNav | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=SPAN |
| 821x1180 fold | 5 Tab bar #primaryNav | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=SPAN |
| 821x1180 fold | 5 Tab bar #primaryNav | wheel | PASS | map unchanged=True |
| 821x1180 fold | 5 Tab bar | tap switches tabs | PASS | trains -> schedules -> shuttles |
| 821x1180 fold | Top bar header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.brand |
| 821x1180 fold | Top bar header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.brand |
| 821x1180 fold | Top bar header | wheel | PASS | map unchanged=True |
| 821x1180 fold | Trains #gridScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=#gridScroll, overflow=False |
| 821x1180 fold | Trains #gridScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=1055 ch=1055 |
| 821x1180 fold | Trains #gridScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 821x1180 fold | Trains #gridScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 821x1180 fold | Schedules → Trains #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TD, overflow=False |
| 821x1180 fold | Schedules → Trains #scScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=1054 ch=1054 |
| 821x1180 fold | Schedules → Trains #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 821x1180 fold | Schedules → Trains #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 821x1180 fold | Schedules pinned switcher | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 821x1180 fold | Schedules pinned switcher | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 821x1180 fold | Schedules pinned switcher | wheel | PASS | map unchanged=True |
| 821x1180 fold | 6 Map area | drag on map not cancelled + native touch drag pans | PASS | native touch pan moved center=True (synthetic touchmove defaultPrevented=True, same as V8.6.4 baseline where Leaflet itself cancels map touchmove) |
| 821x1180 fold | 6 Map area | wheel zoom on map still works | PASS | zoom 11 -> 14 |
| 844x390 land | 1 Shuttles header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 844x390 land | 1 Shuttles header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 844x390 land | 1 Shuttles header | wheel | PASS | map unchanged=True |
| 844x390 land | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in land) | swipe down | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 844x390 land | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in land) | swipe up | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 844x390 land | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in land) | horizontal swipe | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 844x390 land | 2 Hub banner "No more shuttle waves today" | tap | PASS | map unchanged=True, tab stays shuttles |
| 844x390 land | 3 Route cards (top card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 844x390 land | 3 Route cards (top card) | swipe up | PASS | prevented=False (expected False, overflow=True), map/root unchanged=True |
| 844x390 land | 3 Route cards (top card) | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 844x390 land | 3 Route cards (top card) | pull down while scrolled allowed | PASS | prevented=False, map/root unchanged=True |
| 844x390 land | 3 Route cards (top card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 844x390 land | 3 Route cards (middle card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 844x390 land | 3 Route cards (middle card) | swipe up | PASS | prevented=False (expected False, overflow=True), map/root unchanged=True |
| 844x390 land | 3 Route cards (middle card) | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 844x390 land | 3 Route cards (middle card) | pull down while scrolled allowed | PASS | prevented=False, map/root unchanged=True |
| 844x390 land | 3 Route cards (middle card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 844x390 land | 3 Route cards (bottom card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 844x390 land | 3 Route cards (bottom card) | swipe up | PASS | prevented=False (expected False, overflow=True), map/root unchanged=True |
| 844x390 land | 3 Route cards (bottom card) | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 844x390 land | 3 Route cards (bottom card) | pull down while scrolled allowed | PASS | prevented=False, map/root unchanged=True |
| 844x390 land | 3 Route cards (bottom card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 844x390 land | 3 Route cards | native touch swipe up scrolls the list | PASS | scrollTop 0 -> 105, map/root unchanged=True |
| 844x390 land | 4 Schedule › pill | tap opens shuttle schedule | PASS | tab=schedules, mode=Shuttles |
| 844x390 land | 4 Shuttle schedule #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=#scChipStrip, overflow=True |
| 844x390 land | 4 Shuttle schedule #scScroll | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 844x390 land | 4 Shuttle schedule #scScroll | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=156, map/root unchanged=True |
| 844x390 land | 4 Shuttle schedule #scScroll | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 844x390 land | 4 Shuttle schedule #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 844x390 land | 4 Shuttle schedule #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 844x390 land | 5 Tab bar #primaryNav | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=svg |
| 844x390 land | 5 Tab bar #primaryNav | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=svg |
| 844x390 land | 5 Tab bar #primaryNav | wheel | PASS | map unchanged=True |
| 844x390 land | 5 Tab bar | tap switches tabs | PASS | trains -> schedules -> shuttles |
| 844x390 land | Top bar header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.brand |
| 844x390 land | Top bar header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.brand |
| 844x390 land | Top bar header | wheel | PASS | map unchanged=True |
| 844x390 land | Trains #gridScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=H3, overflow=True |
| 844x390 land | Trains #gridScroll | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 844x390 land | Trains #gridScroll | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=23, map/root unchanged=True |
| 844x390 land | Trains #gridScroll | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 844x390 land | Trains #gridScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 844x390 land | Trains #gridScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 844x390 land | Schedules → Trains #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TH, overflow=True |
| 844x390 land | Schedules → Trains #scScroll | swipe up (scroll down) in bounds allowed | PASS | prevented=False, map/root/tiles unchanged=True |
| 844x390 land | Schedules → Trains #scScroll | pull down while scrolled (scrollTop>0) allowed | PASS | prevented=False, scrollTop=139, map/root unchanged=True |
| 844x390 land | Schedules → Trains #scScroll | swipe up past bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 844x390 land | Schedules → Trains #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 844x390 land | Schedules → Trains #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 844x390 land | Schedules pinned switcher | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 844x390 land | Schedules pinned switcher | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 844x390 land | Schedules pinned switcher | wheel | PASS | map unchanged=True |
| 844x390 land | 6 Map area | drag on map not cancelled + native touch drag pans | PASS | native touch pan moved center=True (synthetic touchmove defaultPrevented=True, same as V8.6.4 baseline where Leaflet itself cancels map touchmove) |
| 844x390 land | 6 Map area | wheel zoom on map still works | PASS | zoom 11 -> 14 |
| 1440x900 desk | 1 Shuttles header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 1440x900 desk | 1 Shuttles header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.sh-title-row |
| 1440x900 desk | 1 Shuttles header | wheel | PASS | map unchanged=True |
| 1440x900 desk | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in desk) | swipe down | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 1440x900 desk | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in desk) | swipe up | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 1440x900 desk | 2 Hub banner "No more shuttle waves today" (pinned outside scroller in desk) | horizontal swipe | PASS | prevented=True, map/root unchanged=True, target=#shHubTitle |
| 1440x900 desk | 2 Hub banner "No more shuttle waves today" | tap | PASS | map unchanged=True, tab stays shuttles |
| 1440x900 desk | 3 Route cards (top card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 1440x900 desk | 3 Route cards (top card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 1440x900 desk | 3 Route cards (top card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 1440x900 desk | 3 Route cards (middle card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 1440x900 desk | 3 Route cards (middle card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 1440x900 desk | 3 Route cards (middle card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 1440x900 desk | 3 Route cards (bottom card) | swipe down at scrollTop 0 blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-card-name |
| 1440x900 desk | 3 Route cards (bottom card) | swipe up | PASS | prevented=True (expected True, overflow=False), map/root unchanged=True |
| 1440x900 desk | 3 Route cards (bottom card) | horizontal swipe | PASS | prevented=True, map/root unchanged=True |
| 1440x900 desk | 4 Schedule › pill | tap opens shuttle schedule | PASS | tab=schedules, mode=Shuttles |
| 1440x900 desk | 4 Shuttle schedule #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TH, overflow=False |
| 1440x900 desk | 4 Shuttle schedule #scScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=770 ch=770 |
| 1440x900 desk | 4 Shuttle schedule #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 1440x900 desk | 4 Shuttle schedule #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 1440x900 desk | 5 Tab bar #primaryNav | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=SPAN |
| 1440x900 desk | 5 Tab bar #primaryNav | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=SPAN |
| 1440x900 desk | 5 Tab bar #primaryNav | wheel | PASS | map unchanged=True |
| 1440x900 desk | 5 Tab bar | tap switches tabs | PASS | trains -> schedules -> shuttles |
| 1440x900 desk | Top bar header | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=.brand |
| 1440x900 desk | Top bar header | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=.brand |
| 1440x900 desk | Top bar header | wheel | PASS | map unchanged=True |
| 1440x900 desk | Trains #gridScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=#gridScroll, overflow=False |
| 1440x900 desk | Trains #gridScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=771 ch=771 |
| 1440x900 desk | Trains #gridScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 1440x900 desk | Trains #gridScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 1440x900 desk | Schedules → Trains #scScroll | swipe down at scrollTop 0 blocked (no PTR) | PASS | prevented=True, map/root/tiles unchanged=True, target=TD, overflow=False |
| 1440x900 desk | Schedules → Trains #scScroll | swipe up, content fits (no overflow) blocked | PASS | prevented=True, map/root unchanged=True, sh=770 ch=770 |
| 1440x900 desk | Schedules → Trains #scScroll | horizontal swipe | PASS | prevented=True (no horizontal scroller), map/root unchanged=True |
| 1440x900 desk | Schedules → Trains #scScroll | wheel over surface | PASS | map zoom/center/tiles unchanged=True |
| 1440x900 desk | Schedules pinned switcher | drag down | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 1440x900 desk | Schedules pinned switcher | drag up | PASS | prevented=True, map/root/tiles unchanged=True, target=#scModeSeg |
| 1440x900 desk | Schedules pinned switcher | wheel | PASS | map unchanged=True |
| 1440x900 desk | 6 Map area | drag on map not cancelled + native touch drag pans | PASS | native touch pan moved center=True (synthetic touchmove defaultPrevented=True, same as V8.6.4 baseline where Leaflet itself cancels map touchmove) |
| 1440x900 desk | 6 Map area | wheel zoom on map still works | PASS | zoom 12 -> 15 |
| 390x600 sheet | 6 Chooser .sh-pick-pop | Fri 16:30 tap cluster opens chooser | PASS | routes=['gray', 'green', 'yellow'] expected=['gray', 'green', 'yellow'] |
| 390x600 sheet | 6 Chooser .sh-pick-pop | drag down on chooser header blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-pick-head |
| 390x600 sheet | 6 Chooser .sh-pick-pop | swipe up inside overflowing chooser allowed | PASS | prevented=False, sh=240 ch=171, overflow-y=auto |
| 390x600 sheet | 6 Chooser .sh-pick-pop | swipe up at chooser bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 6 Chooser .sh-pick-pop | pick row yellow after drags | PASS | chooser stayed open after drags=True, focus=yellow, open after pick=False |
| 390x600 sheet | 6 Chooser .sh-pick-pop | Fri 8:30 tap cluster opens chooser | PASS | routes=['gray', 'purple', 'yellow', 'brown'] expected=['gray', 'purple', 'yellow', 'brown'] |
| 390x600 sheet | 6 Chooser .sh-pick-pop | drag down on chooser header blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-pick-head |
| 390x600 sheet | 6 Chooser .sh-pick-pop | swipe up inside overflowing chooser allowed | PASS | prevented=False, sh=300 ch=171, overflow-y=auto |
| 390x600 sheet | 6 Chooser .sh-pick-pop | swipe up at chooser bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 390x600 sheet | 6 Chooser .sh-pick-pop | pick row brown after drags | PASS | chooser stayed open after drags=True, focus=brown, open after pick=False |
| 390x600 sheet | 6 Shuttle dot | tap standalone gray dot | PASS | focus=gray, chooser open=False, zoomed in 0 level(s) to separate dots |
| 360x580 sheet | 6 Chooser .sh-pick-pop | Fri 16:30 tap cluster opens chooser | PASS | routes=['gray', 'green', 'orange', 'purple', 'red', 'yellow'] expected=['gray', 'green', 'orange', 'purple', 'red', 'yellow'] |
| 360x580 sheet | 6 Chooser .sh-pick-pop | drag down on chooser header blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-pick-head |
| 360x580 sheet | 6 Chooser .sh-pick-pop | swipe up inside overflowing chooser allowed | PASS | prevented=False, sh=420 ch=165, overflow-y=auto |
| 360x580 sheet | 6 Chooser .sh-pick-pop | swipe up at chooser bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 6 Chooser .sh-pick-pop | pick row yellow after drags | PASS | chooser stayed open after drags=True, focus=yellow, open after pick=False |
| 360x580 sheet | 6 Chooser .sh-pick-pop | Fri 8:30 tap cluster opens chooser | PASS | routes=['gray', 'green', 'orange', 'purple', 'red', 'yellow', 'brown', 'violet'] expected=['gray', 'green', 'orange', 'purple', 'red', 'yellow', 'brown', 'violet'] |
| 360x580 sheet | 6 Chooser .sh-pick-pop | drag down on chooser header blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-pick-head |
| 360x580 sheet | 6 Chooser .sh-pick-pop | swipe up inside overflowing chooser allowed | PASS | prevented=False, sh=540 ch=165, overflow-y=auto |
| 360x580 sheet | 6 Chooser .sh-pick-pop | swipe up at chooser bottom blocked | PASS | prevented=True, map/root unchanged=True |
| 360x580 sheet | 6 Chooser .sh-pick-pop | pick row violet after drags | PASS | chooser stayed open after drags=True, focus=violet, open after pick=False |
| 360x580 sheet | 6 Shuttle dot | tap standalone gray dot | PASS | focus=gray, chooser open=False, zoomed in 1 level(s) to separate dots |
| 740x860 fold | 6 Chooser .sh-pick-pop | Fri 16:30 tap cluster opens chooser | PASS | routes=['gray', 'green', 'orange', 'purple', 'red', 'yellow'] expected=['gray', 'green', 'orange', 'purple', 'red', 'yellow'] |
| 740x860 fold | 6 Chooser .sh-pick-pop | drag down on chooser header blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-pick-head |
| 740x860 fold | 6 Chooser .sh-pick-pop | swipe up, chooser fits, blocked | PASS | prevented=True, sh=420 ch=420 |
| 740x860 fold | 6 Chooser .sh-pick-pop | pick row yellow after drags | PASS | chooser stayed open after drags=True, focus=yellow, open after pick=False |
| 740x860 fold | 6 Chooser .sh-pick-pop | Fri 8:30 tap cluster opens chooser | PASS | routes=['gray', 'green', 'orange', 'purple', 'red', 'yellow', 'brown', 'violet'] expected=['gray', 'green', 'orange', 'purple', 'red', 'yellow', 'brown', 'violet'] |
| 740x860 fold | 6 Chooser .sh-pick-pop | drag down on chooser header blocked | PASS | prevented=True, map/root unchanged=True, target=SPAN |
| 740x860 fold | 6 Chooser .sh-pick-pop | swipe up, chooser fits, blocked | PASS | prevented=True, sh=540 ch=540 |
| 740x860 fold | 6 Chooser .sh-pick-pop | pick row violet after drags | PASS | chooser stayed open after drags=True, focus=violet, open after pick=False |
| 740x860 fold | 6 Shuttle dot | tap standalone gray dot | PASS | focus=gray, chooser open=False, zoomed in 1 level(s) to separate dots |
| 768x1024 fold | 6 Chooser .sh-pick-pop | Fri 16:30 tap cluster opens chooser | PASS | routes=['gray', 'green', 'orange', 'purple', 'red', 'yellow'] expected=['gray', 'green', 'orange', 'purple', 'red', 'yellow'] |
| 768x1024 fold | 6 Chooser .sh-pick-pop | drag down on chooser header blocked | PASS | prevented=True, map/root unchanged=True, target=.sh-pick-head |
| 768x1024 fold | 6 Chooser .sh-pick-pop | swipe up, chooser fits, blocked | PASS | prevented=True, sh=420 ch=420 |
| 768x1024 fold | 6 Chooser .sh-pick-pop | pick row yellow after drags | PASS | chooser stayed open after drags=True, focus=yellow, open after pick=False |
| 768x1024 fold | 6 Chooser .sh-pick-pop | Fri 8:30 tap cluster opens chooser | PASS | routes=['gray', 'green', 'orange', 'purple', 'red', 'yellow', 'brown', 'violet'] expected=['gray', 'green', 'orange', 'purple', 'red', 'yellow', 'brown', 'violet'] |
| 768x1024 fold | 6 Chooser .sh-pick-pop | drag down on chooser header blocked | PASS | prevented=True, map/root unchanged=True, target=SPAN |
| 768x1024 fold | 6 Chooser .sh-pick-pop | swipe up, chooser fits, blocked | PASS | prevented=True, sh=540 ch=540 |
| 768x1024 fold | 6 Chooser .sh-pick-pop | pick row violet after drags | PASS | chooser stayed open after drags=True, focus=violet, open after pick=False |
| 768x1024 fold | 6 Shuttle dot | tap standalone gray dot | PASS | focus=gray, chooser open=False, zoomed in 1 level(s) to separate dots |

## Screenshots (Fri Dec 18 21:15 PT, 0 live)
- /workspace/railmap_bot/releases/shots_v8_6_5/01_390x600_sheet_shuttles_drawer.png
- /workspace/railmap_bot/releases/shots_v8_6_5/02_740x860_fold_shuttles_drawer.png
- /workspace/railmap_bot/releases/shots_v8_6_5/03_390x600_sheet_trains_drawer.png
- /workspace/railmap_bot/releases/shots_v8_6_5/04_740x860_fold_schedules_shuttles.png

The layout is unchanged from V8.6.4 because the diff is CSS containment plus a JS guard. Shuttle dots sit on their routes.

## Known notes
- On fold and desk at 21:15 the Shuttles list fits without overflow (.sh-cards 695/695 at 740x860), so every drag there is blocked, which is correct. On land the hub banner sits outside the scrolling .sh-cards, so it is treated as pinned chrome and its drags are blocked.
- Hide and the collapsed Shuttles handle exist only in sheet mode. On fold the panel is always open, so the Shuttles header was tested instead.
