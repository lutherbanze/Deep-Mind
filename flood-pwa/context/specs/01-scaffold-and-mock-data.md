# Unit 01: Scaffold + Mock Data

## Goal

Create the static app skeleton (HTML/CSS/JS files) and the two mock JSON datasets, and confirm both load correctly with no server or build step.

## Design

Single-page layout per `ui-context.md`: top risk section, middle shelter list section, bottom/hidden map section (map itself built in Unit 04, but the container div exists now).

## Implementation

### `index.html`
- Basic HTML5 shell, viewport meta tag for mobile, links `css/styles.css`, loads Leaflet CSS/JS from CDN, loads `js/data.js`, `js/distance.js`, `js/geolocation.js`, `js/map.js`, `js/app.js` (in that order, as plain `<script>` tags, no modules needed).
- Add PWA basics: `<meta name="theme-color">`, a simple `manifest.json` is optional — skip unless time allows, not required for the demo.
- Empty containers with ids: `#risk-section`, `#shelters-section`, `#map-section`.

### `data/risk.json`
- One object: `{ "zona": "Búzi Centro", "risco": "Alto" }`.

### `data/shelters.json`
- Array of 8-10 objects with real, plausible coordinates around Búzi/Beira, Mozambique. Fields: `id`, `nome`, `lat`, `lng`, `tipo` (`escola`/`igreja`/`centro_comunitario`), `capacidade` (number).

### `js/data.js`
- `fetch` both JSON files, expose them via a small `loadData()` async function returning `{ shelters, risk }`. Log to console on success/failure for debugging during the build.

## Dependencies

- None beyond Leaflet, loaded via CDN `<script>`/`<link>` tags (no npm install, no build step).

## Verify When Done

- [ ] Opening `index.html` (via a static server, e.g. `npx serve` or `python -m http.server`) loads with no console errors.
- [ ] `loadData()` logs both datasets to the console correctly.
- [ ] Shelter coordinates are real, plausible values for the chosen Mozambican region.
