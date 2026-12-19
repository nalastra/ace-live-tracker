# ACE Live Tracker V8.5.1: Change Note

**Date:** December 18, 2026 (PT)
**Built from (untouched):** `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_5.html`
- v8_5 SHA-256: `2e58066e3cf728e4a9473b28cd743e524d550d4e532e87a66ece2084061e2669` (verified before and after; unchanged)
**Output:** `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_5_1.html`
- Size: **996,631 bytes**
- SHA-256: `273e35a64ba621c513606be5c563c5cc08cdbdf44aaa67db7f6bc777b4930829`
**Screenshots:** `/workspace/railmap_bot/releases/shots_v8_5_1/`
**Build/verify scripts:** `/workspace/railmap_bot/work/v851/` (`build.py`, `verify_v851.py`, `verify_v851.txt`, `diff.txt`)

Built in response to Nathan's live test on his iPhone Duo (6:53–6:54 AM PT, Dec 18).

## The 4 fixes

### 1. Shuttles show only on the Shuttles tab, with a Map pins toggle
- **Root cause in v8.5:** `setActiveTab()` turned shuttles on when you entered Shuttles (`setShuttlesActive(true)`), but nothing turned them off when you left. The shuttle lines, stops and dots stayed on the map on Trains.
- **Fix:** new `shuttlesShownOnMap()` returns true only when `shuttlesOn && shuttleMapPins && body.dataset.tab === 'shuttles'`. `syncShuttles()`, `tickShuttles()` and the legacy shuttle menu (`syncShuttleMenu`) all use it. Leaving for Trains or Schedules calls `setShuttlesActive(false)` and syncs right away, which also clears any shuttle selection or card.
- The `Schedule ›` jump and the Schedules route chips no longer switch shuttles on behind the Schedules tab. The route filter (`shuttleFocus`) is kept.
- **New toggle:** a 44 px `Map pins: On` / `Map pins: Off` button (`#shMapPins`, `aria-pressed`) in the Shuttles header. It hides or shows shuttle dots, pills, lines and stops while you stay on Shuttles. Entering Shuttles always starts with pins On.
- Tested: Trains → Shuttles → Trains, plus Shuttles → Schedules → Trains, at 390×844, 320×568, 740×860 and 1440×900. 0 shuttle marks or lines on Trains and Schedules every time.

### 2. The forced "NEXT DEPARTURES · GREAT AMERICA" card is removed
- Removed the `#nextDepStrip` section, all `.nd-*` CSS, `renderNextDepStrip()` and its 4 call sites, the strip's click handler, and the land/fold/desk rules that referred to it. The fold and desk rules that hid `.rail-handle-wrap` are kept. No `nextDepStrip`, `nd-strip` or `renderNextDepStrip` remains.
- **Phones and front screens (sheet mode), collapsed Trains tab:** a compact `Live trains ▲` pill (44 px tall, bottom right) sits just above the bottom tab bar. Tapping it opens the live WB/EB station grid. The open sheet has a visible `Hide ▾` button (65×44). The handle itself, `Esc`, and `Hide` all collapse it. The handle title switches between "Live trains" (collapsed) and "All stations" (open), with matching aria-labels.
- **Tap outside:** when the Trains sheet is open on a phone it covers the map down to the tab bar, so there is no map area outside it to tap. `Hide`, the handle and `Esc` are the ways to collapse it. A map-click handler is wired for any layout where map is exposed.
- **Landscape phone (844×390), unfolded fold (680–900) and desktop:** the right rail shows the live train grid directly, with no Great America card.
- Unobstructed map height on the default Trains view: **320×568 81.7%**, **390×844 87.7%**, **430×932 88.8%**. v8.5 was about 56%.

### 3. Train dots and ID badges flashing: root cause and fix
- **Root cause:** `tickMotion()` runs every 1 s. For every train it calls `upsertMarker()`, and for an existing marker that called `m.marker.setIcon(L.divIcon(...))`. `setIcon` throws away the marker's icon element and builds a new one. The new `.train-wrap` has none of the label placement classes (`lbl-l`, `lbl-u`, `lbl-d`), so the badge jumps back to its default spot on the right of the dot. A hidden label (`lbl-hide`) also became visible again. v8.5 changed label placement to run only when a train moved (`if (moved) scheduleLabels()`). So on ticks where no train moved, the badge stayed in the wrong place until the next move or pan, then jumped back. That swap of the DOM node plus the badge jumping reads as a flash every second or two.
- This `setIcon` call was already in v8.4, but v8.4 re-placed labels every second, which hid the jump. v8.5's "only on movement" change exposed it. Measured on v8.5 at 390×844 with synthetic live trains: the `.train-wrap` node was replaced about once per second (7 removals and 7 additions in 6 s), and its class went back to plain `train-wrap`.
- **Fix:** `upsertMarker()` never calls `setIcon()` on an existing marker. The new `syncMarkerDom()` updates `selected`, `stale`, `stale-gps`, `special` and `sched` on the existing `.train-wrap` with `classList.toggle`, and updates the label text with `textContent` only when it changed (then re-places labels). The click handler is bound once, when the marker is created; the old code unbound and rebound it on every tick. Positions still move with `setLatLng()`. Label placement classes stay on the node.
- **Proof (Playwright):** 8 ticks, each a synthetic live refresh with new coordinates plus `unifiedTick()` and `placeTrainLabels()`. Checked with a MutationObserver on `#map` and node identity (`prev === curr`) for wrap, dot, label and marker icon: **0 removals, 0 additions, identity kept on every tick, opacity 1 and visibility visible on every tick, trains moved.** Label classes such as `lbl-l` stayed on the node.

### 4. Train badges clipped at the map edge
- In v8.5 the rebuilt icon lost `lbl-l`, so ACE05 at Stockton went back to the right side and ran past the edge (v8.5 at 390×844: label right edge 401 > 390). The in-place update fixes that part.
- Also added a final guard, `trainLabelsInsideEdges()`, at the end of `placeTrainLabels()`. If a visible badge crosses any map edge (4 px margin), it tries the left side first when the right edge is crossed, then the other positions, and keeps the first that fits. The edge margin used when choosing a side went from 2 px to 4 px.
- Result: ACE05 at Stockton is fully inside at 320×568 (label 243–299), 390×844 (257–313, flipped left) and 430×932 (365–421). The same holds at zoom 13 near Stockton.

## Static checks
- 7/7 protected lines byte-identical to v8_5 and v8_4: ACE_KEY, ACE_ROUTE, ACE_SPEED_PROFILE, ACE_STATIONS, CARTO tile URL, 511 datafeeds URL, 511 VehicleMonitoring URL.
- 0 external script/link CDN tags. 0 `#6B7380`. `backdrop-filter` appears only in 2 comments saying it was removed. 0 `startViewTransition`. `setInterval` count unchanged (2, the unified loops).
- `Lat/Man`, the EB order, the 4-train grid, the 8-route schedules with Gray L1/L2 and the desktop 8×4 matrix are unchanged.
- No new `innerHTML` with outside data; the count went from 13 to 12 because the Next Departures strip was removed.
- "511" and "Holding" appear only in code, feed URLs and the internal `pillHolding` name, same as v8.5.

## Playwright results (offline; 511 feed stubbed with synthetic trains, all other non-CARTO requests aborted; plus 100% offline runs)
Suite: `work/v851/verify_v851.py v8_5_1`: **158/158 passed, 0 JS/console errors** in every run.

| Area | Result |
|---|---|
| (a) Tab isolation, 4 viewports | Pass: 0 shuttles on Trains; shown on Shuttles; Map pins Off → 0, On → restored; back to Trains → 0; Schedules → 0 |
| (b) Clean Trains map | Pass: no Next Departures card; free map 81.7% / 87.7% / 88.8%; handle expands; Esc and Hide collapse back to ≥ 80% |
| (c) Zero-flash motion | Pass: 0 remounts, identity kept, opacity 1 |
| (d) Edge labels | Pass: ACE05 and all badges inside the map edges at 320, 390, 430 |
| (e) Regressions, 8 viewports | Pass: shuttle pill tap, Schedule › jump (Green VTA 823, Sept 28 AM order), 8 routes 822–831, Gray L1/L2, desktop 8×4 matrix, Schedules EB order, top bar 52 px with no clipping |
| D1 / D2 / F1 | Pass: 100% offline schedules and 8 shuttle cards; GPS paused banner, zoom clearance ≥ 8 px, no top-bar clipping; bfcache pageshow restarts both timers |
| Live resize | Pass: 390×844 → 740×860 → 860×740 → 430×932 |

Network: the page only requested CARTO tiles and the intercepted 511 VehicleMonitoring URL. No live feed was reached.

## Screenshots (checked by eye)
- `01_320x568_trains_clean.png`: clean map, Live trains pill, ACE05 fully visible, 0 shuttles
- `02_390x844_trains_clean.png`: after Trains → Shuttles → Trains, ACE05 flipped left, clean
- `03_390x844_trains_expanded.png`: live WB grid with the Hide button
- `04_390x844_shuttles_tab.png`: shuttle pins, Map pins: On, chips, Schedule ›
- `05_390x844_shuttles_hidden.png`: Map pins: Off, no shuttle pins
- `06_740x860_duo_trains_clean.png`: unfolded 50/50 split, clean map and live grid, 0 shuttles
- `07_1440x900_desktop_shuttle_matrix.png`: desktop 8×4 matrix
- `08_720x450_zoom200.png`: 200% zoom

## Notes
- On 320×568 with GPS paused, the free map is 76.4%, because of the banner. Without the banner it is 81.7%.
- The Shuttles header title "Great America Shuttles" wraps onto two lines at 390 px because of the new toggle. It works, but could be tightened in a later polish pass.
