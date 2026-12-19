# ACE Live Tracker

Live map and schedules for ACE trains and Great America shuttles (SJRRC). The app is a single HTML file, built from `src/index.template.html`.

## Setup

The 511 API key and the CARTO basemap tile key are **not** stored in this repository. They are injected at build time from environment variables:

- `ACE_511_KEY`: 511.org transit API key
- `CARTO_TILE_KEY`: CARTO basemap tile key

For local builds, copy `.env.example` to `.env` and fill in the values (`.env` is git-ignored):

```sh
cp .env.example .env
npm run build      # writes dist/index.html
```

On Netlify, set both variables under Site configuration → Environment variables. `netlify.toml` runs `node build.mjs` and publishes `dist/`.

## Releases

Per-release change notes are in `docs/releases/`. Each release is tagged (`v8.4` … `v8.6.4`).

## Data sources

- **511.org** supplies live ACE train positions. This is temporary until SJRRC's internal train GPS feed replaces it.
- Shuttle positions are schedule-based.
- Basemap tiles are CARTO Positron.
