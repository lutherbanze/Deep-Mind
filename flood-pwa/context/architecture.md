# Architecture

## Stack

| Layer      | Technology                  | Role                                               |
| ---------- | ---------------------------- | --------------------------------------------------- |
| Runtime    | Static HTML + CSS + vanilla JS (no build step) | Entire app; zero-config, opens directly or via any static server |
| Mapping    | Leaflet.js + OpenStreetMap tiles | Free, no API key, works on slow connections        |
| Data       | Local static JSON files       | Mock shelters + mock risk level                    |
| Routing    | Straight-line geometry (Leaflet Polyline) | MVP route; OSRM public demo only as a stretch goal |
| Hosting    | Any static host (Vercel/Netlify/GitHub Pages) | Zero-config deploy                                 |

No framework, no bundler, no backend, no database, no auth provider. This is intentional — every layer above is chosen to minimize setup time inside a 1-hour build.

## System Boundaries

- `index.html` — single page shell, loads CSS and JS, contains the app's DOM structure (risk screen, shelter list, map container).
- `css/styles.css` — all styling. Mobile-first, large tap targets, high contrast for outdoor/low-connectivity use.
- `js/data.js` — loads and exposes the two local JSON datasets (shelters, risk).
- `js/geolocation.js` — wraps `navigator.geolocation`, exposes user coordinates or a fallback.
- `js/distance.js` — Haversine formula and shelter-sorting logic. Pure functions, no DOM access.
- `js/map.js` — Leaflet map setup, markers, and route line rendering.
- `js/app.js` — wires everything together: reads state, updates DOM, handles the shelter-selection and risk-selector interactions.
- `data/shelters.json` — mock shelter list.
- `data/risk.json` — mock risk level(s) by zone.

## Data Model

### `data/risk.json`
```json
{
  "zona": "Búzi Centro",
  "risco": "Alto"
}
```
Risk is one of: `Baixo`, `Médio`, `Alto`, `Crítico`.

### `data/shelters.json`
Array of objects: `{ id, nome, lat, lng, tipo, capacidade }`. `tipo` is one of: `escola`, `igreja`, `centro_comunitario`.

## Auth / Access Model

None. No login. No user accounts. No write access to any data — everything is read-only static JSON plus client-side geolocation.

## Invariants

1. No network call may require a secret API key or paid tier — every external dependency (Leaflet, OSM tiles) must work unauthenticated.
2. No SMS/USSD code of any kind exists in this codebase, even mocked — that flow is README-only.
3. Distance and shelter ranking logic (`js/distance.js`) has zero DOM dependencies — it must be a pure function so it can be tested/verified independent of rendering.
4. The app must render a usable screen even if geolocation is denied or unavailable (fallback to a default coordinate near the mock shelters).
5. All user-facing text is in Portuguese.
