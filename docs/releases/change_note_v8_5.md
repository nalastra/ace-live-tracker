# ACE Live Tracker V8.5 — Change Note

**Date:** December 17, 2026 (PT)  
**Built from (untouched):** `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_4.html`  
- `v8_4` SHA-256: `088a4d256719d9730b130c8837482b2c1e690a24abaf0d919fcd8516ca2e74e4`  
**Output:** `/workspace/railmap_bot/releases/ACE_Live_Tracker_Positron_Key_v8_5.html` (992,910 bytes)  
- `v8_5` SHA-256 (after QA patch): `2e58066e3cf728e4a9473b28cd743e524d550d4e532e87a66ece2084061e2669`  
- Size: 995,698 bytes  
- Pre-patch `v8_5` SHA-256: `2f46d4b8976265b1d56de518559b2cb46467d1d1493bd5d4fdb9d35188b2fe99` (backup: `/workspace/railmap_bot/work/v85/v8_5_pre_patch.html`)  
**Screenshots:** `/workspace/railmap_bot/releases/shots_v8_5/` (18 screenshots; 01, 08 re-captured and 17, 18 added after the QA patch)

---

## Summary of Changes

### 1. Public-Readiness Blockers (`D1–D6`)
- **D1 — Self-contained engine & offline schedules:**
  - Inlined pinned Leaflet `1.9.4` CSS (14,806 B) and JS (147,552 B) directly inside the single HTML file (verified SHA-384 match to `v8_4` SRI tags).
  - Embedded static ACE weekday train timetable JSON and all 8 Great America VTA shuttle timetables (`ACE_EMBEDDED_SCHEDULES`); removed runtime JSZip CDN tag and JSZip dependency completely. Zero external `<script src="http...">` or `<link rel="stylesheet" href="http...">` tags remain.
  - Added graceful map/tile offline fallback (`#mapFallback` + `#tileOfflinePill` positioned clear of zoom buttons) so route polyline, Next Departures, and all Train/Shuttle schedules remain 100% functional when basemap tiles fail or are blocked.
- **D2 — Mid-ride GPS feed-drop resilience (`AB2 Variant B`):**
  - Added 11 s `AbortController` timeout (`fetchWithTimeout`) on live polling with clean auto-retry and backoff.
  - On feed drop/timeout, automatically falls back to the embedded weekday schedule and displays amber `GPS paused` top-bar pill + `Last seen X min ago · Showing scheduled times` banner + dashed amber stale pins (`.train-wrap.stale-gps`) until GPS resumes.
  - Audited all UI copy: zero `"511"` or `"Holding"` user-facing strings remain.
- **D3 + U2 + `AB1 (B)` + `AB4 (B)` — Minimal 52 px top bar & 3-tab primary switcher:**
  - Single-row `52 px` top bar everywhere (`ACE` logo + title/status + live status pill only) — eliminates 320 px multi-row wrap and 200% zoom (`720×450`) overlap.
  - Explicit 3-tab `<nav>` switcher (`Trains · Shuttles · Schedules`, replacing hidden `≡` hamburger) in a `46 px`+ bottom thumb bar on phones/cover screens and docked at the top of the right rail on unfolded foldables and desktop.
- **D4 — Foldable hinge-safe split:**
  - Across unfolded foldable widths (`680–900 px`: iPhone Duo `740×860`, Galaxy Z Fold `717×829`, Pixel Fold `841×701`), renders a strict 50/50 split with a `20 px` center hinge-safe gutter (`--hinge-gutter: 20px`), progressively enhanced with `@media (horizontal-viewport-segments: 2)` and `env(viewport-segment-*)`. Zero controls or headers cross the crease.
- **D5 + U5 + `AB3 (B)` — First-timer discoverability:**
  - Inline scrollable color-coded shuttle route chips (`All · 8` + all 8 routes) and live/scheduled route cards directly inside the `Shuttles` tab (no hidden `Routes` pill).
- **D6 — WCAG 2.1 AA accessibility:**
  - Darkened `--muted` from `#6B7380` to `#4B5563` (7.56:1 contrast on white).
  - Switched typography to `rem` with a `12 px` (`0.75rem`) floor.
  - Added thin dark outlines (`.swatch-outline`) on **Yellow (`#FFE601`), Violet (`#BBB7DA`), and Gray (`#939598`)** route dots, swatches, and accent bars to clear 3:1 UI contrast on white.
  - Restored `2 px` `:focus-visible` outlines on map zoom buttons (`>= 44×44 px` touch targets); added skip link, `<main>`, `<nav>`, and `aria-live="polite"` on `#statusLine`.

### 2. Performance & Adaptive Shell (`U3` partial + `U4`)
- **U3 (`@container` only):** Added `@container rail` queries on `.rail-views` for the desktop 8×4 shuttle matrix (`>= 400 px`) and narrow Next Departures tile stacking. Zero `document.startViewTransition` calls.
- **U4 (Cut 1-second layout thrash):** Consolidated the four separate `setInterval(..., 1000)` loops (including every-second `placeTrainLabels()` DOM reads) into a single rAF-throttled unified scheduler (`startUnifiedLoops` / `stopUnifiedLoops` with matching `clearInterval` on `pagehide`), triggering `scheduleLabels()` only on zoom/pan or actual train coordinate updates. Removed heavy `backdrop-filter` blur rules.

### 3. First-Class 8-Route Shuttle Schedules (`S1–S4`, `U1`, `AB5 (B)`, `AB6 (A)`, `AB7 (A)`)
- **S1 (`Schedules` tab — `AB5 Variant B`):** `44 px` `Trains | Shuttles` toggle, `AM · From train (WB)` / `PM · To train (EB)` switch (auto-defaults AM before noon PT, PM after), scrollable `44 px` chips (`All · 8` + 8 routes, plus `All Gray | Line 1 | Line 2` sub-pill when `Gray` is selected), default grouping by connecting ACE train (`ACE01/03/05/07` AM, `ACE02/04/06/08` PM) with `Gray · Line 1` and `Gray · Line 2` as distinct rows, subtle VTA route codes (`822–831`), auto-scroll to next train, and `✓ Offline ready` pill.
- **S2 (`Shuttles` tab — `AB7 Variant A`):** Live shuttle map + inline 8-route chips + route cards with live ETA, `Meets ACE XX`, and a `44 px` `Schedule ›` pill on every route card that deep-links straight into `Schedules → Shuttles` pre-filtered to that route. Tapping the card body still selects/toggles the route on the map.
- **S3 + U1 (`AB6 Variant A`):** Collapsed equal-weight "Next Departures · Great America" twin-tile strip (`ACE TRAIN` left, connecting `SHUTTLE` right, identical `1.5rem` / `24 px` countdowns & colored edge accents), leaving 63.2% unobstructed map on `320×568` and automatically stacking into 2 equal rows at 200% zoom (`720×450`).
- **S4 (Desktop `@container` matrix):** At `>= 400 px` rail width (`1440×900`, `440 px` rail), `Schedules → Shuttles` automatically switches to an **8-route (9 rows incl. Gray L1/L2) × 4-train departure matrix** with the next train column highlighted.

---

## Shuttle Schedule Verification Table (VTA Web + ACE Train Pairings)

| Route | VTA Code | Area | Verified Key Schedule Check |
|---|---|---|---|
| **Green** | `823` | North Santa Clara | **Sept 28, 2026 AM stop order verified:** Great America `6:06 AM` → America Center Terminal `6:10 AM` → Old Mountain View-Alviso & Great America `6:14 AM` → Patrick Henry & Democracy `6:19 AM` → Old Ironsides & Tasman `6:23 AM` (same order for `7:31`, `8:36`, `9:28`) |
| **Brown** | `828` | North San Jose | **PM Train 04 arrival verified:** River Oaks & 1st `3:16 PM` → ... → Great America Station **`3:39 PM`** (VTA web time, replacing outdated ACE PDF) |
| **Gray · Line 1** | `822` | South Sunnyvale | **AM:** ACE01 (`6:06→6:38`), ACE03 (`7:31→8:03`), ACE05 (`8:36→9:08`). **PM:** ACE04 (`3:09→3:39`), ACE06 (`4:05→4:39`), ACE08 (`4:59→5:39`) from Kifer & Oakmead Village |
| **Gray · Line 2** | `822` | South Sunnyvale | **AM:** ACE03 (`7:31→8:03`), ACE05 (`8:36→9:08`), ACE07 (`9:28→10:00`). **PM:** ACE02 (`1:44→2:14` Kifer), ACE06 (`4:07→4:39` Evelyn), ACE08 (`5:00→5:39` Evelyn) |
| **Violet** | `831` | South Milpitas | AM `6:06/7:31/8:36/9:28` → Lundy & Commerce; PM `1:41/2:40/3:40/5:01` → Great America (`2:14/3:13/4:19/5:39`) |
| **Orange** | `824` | Mountain View | AM `6:06/7:31/8:36/9:28` → Meadow & Meadow Cir; PM `1:31/2:35/3:35/4:50` → Great America (`2:14/3:10/4:25/5:40`) |
| **Purple** | `825` | West Milpitas | AM `6:06/7:31/8:36/9:28` → Ranch & McCarthy; PM `1:49/3:14/4:12/5:12` → Great America (`2:14/3:39/4:39/5:39`) |
| **Red** | `826` | North Sunnyvale | AM `6:06/7:31/8:36/9:28` → Mathilda & Almanor; PM `1:36/3:06/4:03/4:55` → Great America (`2:14/3:39/4:39/5:39`) |
| **Yellow** | `827` | South Santa Clara | AM `6:06/7:31/8:36/9:28` → Scott & Octavius; PM `1:44/3:09/4:07/5:05` → Great America (`2:14/3:39/4:39/5:39`) |

---

## Verification Results

### Protected-Line & Static Checks (All Passed)
- **Byte-identical to `v8_4`:** `ACE_ROUTE` (366,883 chars, indices 0–1658 locked), `ACE_SPEED_PROFILE` (1,169 chars), `ACE_STATIONS` (555 chars), `ACE_KEY`, CARTO Positron `L.tileLayer` URL line, and both 511 feed URL lines.
- **Zero external CDN tags:** No `<script src="http...">`, no `<link href="http...">`, no `unpkg.com`, no `JSZip`.
- **Zero `startViewTransition`**, `@container` active, `setInterval` consolidated to 2 (90 s poll + 1 s unified rAF tick) with matching `clearInterval`.
- **Zero `"511"` or `"Holding"` user-facing strings.**

### Offline Headless Playwright Suite (27 / 27 Passed, 0 JS Errors)
- **Viewports tested (0 JS/console errors):** `320×568`, `390×844`, `740×860` (iPhone Duo), `717×829` (Galaxy Z Fold), `841×701` (Pixel Fold), `1440×900` (desktop), `720×450` (200% zoom), `844×390` (phone landscape).
- **Live resize verified:** `390×844` (`sheet`) → `740×860` (`fold`) → `1440×900` (`desk`).
- **D1 100% offline/blocked-tiles fallback verified:** Map tiles blocked + feed aborted → offline pill shown clear of zoom controls, purple route rendered, Next Departures and all 4 AM/PM train-grouped shuttle schedules work with 0 JS errors.
- **D2 GPS-drop verified:** `GPS paused` amber pill, `Last seen 4 min ago · Showing scheduled times` banner, 2 dashed amber stale pins, embedded schedule active.
- **D4 Hinge-safe split verified:** Exact `20 px` center gutter on `740×860`, `717×829`, and `841×701` with zero elements crossing the crease.
- **S1–S4 verified:** Green AM stop order, Brown PM ACE04 `3:39 PM`, Gray Line 1 & Line 2 sub-pill, `Schedule ›` deep-link, twin-tile Next Departures (63.2% map on `320×568`, stacked 2 rows at `720×450`), desktop `@container` 8×4 matrix (`440 px` rail, 9 rows incl. Gray L1/L2, next-train column highlighted).
- **V8.4 regressions verified:** Direct shuttle dot & label pill tap + 2nd tap toggle off, Orange visible at zoom 11 + F4 `syncShuttles()` clear, flipped EB order (`San Jose → Stockton`), 4-train WB/EB train timetable grid, `Lat/Man` compact map label, keyboard `Esc` dismissal.

---

## QA Patch (Dec 17, 2026, ~11:30 PM PT) — Code Reviewer + Web Designer audit

Patched in place. `v8_4` untouched. Refactor backlog `B1–B5` untouched. All 7 protected lines re-checked byte-identical.

| Item | Change |
|---|---|
| **F1** | `pageshow` now restarts the unified loops: `if (ev.persisted \|\| !_tickTimer) startUnifiedLoops(); resumeLive();`. After a bfcache `pagehide`, both `_tickTimer` and `_pollTimer` restart. |
| **R1 + F2** | `.gps-banner { pointer-events: none; }`. New `syncGpsZoomOffset()` measures the visible banner bottom and sets `--gps-zoom-top` = bottom + 8 px; `body.gps-banner-clear .leaflet-top(.leaflet-left)` uses it. It runs from `syncGpsBanner()` and from `uiReflow()`. Measured zoom-top minus banner-bottom: 8.6–8.8 px at 320×568, 390×844, 740×860, 1440×900, 720×450, 844×390. In phone `sheet` mode with the Schedules tab open, `#gpsBanner` and the tile-offline pill are hidden; the amber `GPS paused` pill stays in the top bar. |
| **R2** | `.topbar .brand` is `min-width: 0; flex: 1 1 auto`. `#topTitle` and `#statusLine` get `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`. Narrow top bars use `gap: 6px; padding: 0 8px`. When GPS is paused, the top-bar subtitle reads `Scheduled times`. To keep the title and subtitle whole next to the wider `GPS paused` pill, the logo scales down slightly in narrow panes: 14 px tall below 360 px (header side padding 6 px there), 17 px on fold and land panes. |
| **P1** | The legacy `.brand h1::after { content: "·" }` is disabled inside `.topbar`, so there is no trailing middot on phones. |
| **P2** | `.leaflet-control-attribution` is hidden while the phone Schedules sheet is open. |
| **P3** | All 6 remaining `#6B7380` occurrences (4 CSS rules plus 2 JS inline styles) now use `var(--muted)`. The last active `backdrop-filter` (`.ops-banner`) is removed. |
| **P4** | Below 380 px the banner shows the short copy `GPS paused · Scheduled times` on one line (30.2 px tall). On 320×568 with GPS paused, 63.2% of the screen height is map. |

### QA patch verification
- Static: 7/7 protected lines byte-identical to `v8_4`; zero external CDN tags; zero `#6B7380`; zero active `backdrop-filter`; zero `startViewTransition`. The only `511`/`Holding` strings left are code comments, the internal `pillHolding` variable and an internal `throw new Error` message; none is user-facing.
- QA checks (`/workspace/railmap_bot/work/v85/patch/verify_qa.py`): **38/38 passed**, 0 JS errors. Covers F1, banner `pointer-events`, zoom clearance at 6 viewports, R2 clipping at 6 viewports, P1, P2, P4, and the phone Schedules banner hidden with `Trains | Shuttles` hit-tested and clickable.
- Existing V8.5 suite (`/workspace/railmap_bot/work/v85/verify_v85.py`): **27/27 passed**, 0 JS/console errors.
- Screenshots: `01_320x568_next_departures.png`, `08_390x844_gps_paused.png`, `17_320x568_gps_paused.png`, `18_390x844_schedules_gps_paused.png`.
