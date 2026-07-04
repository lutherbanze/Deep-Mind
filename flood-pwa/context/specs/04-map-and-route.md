# Unit 04: Map + Route

## Goal

Render a Leaflet map showing the user's position and, once a shelter is selected, the shelter's position plus a straight-line route between them.

## Design

Per `ui-context.md`: full-width map in `#map-section`, OSM tile layer, distinct marker styling for user vs. shelters, solid route line in the `--action` color.

## Implementation

### `js/map.js`
- `initMap(containerId, center)`: creates a Leaflet map centered on the user's location (or fallback), adds the OSM tile layer, returns the map instance.
- `showUserMarker(map, location)`: adds/updates a marker for the user.
- `showShelterRoute(map, userLocation, shelter)`: adds/updates a marker for the selected shelter and draws a `L.polyline` between user and shelter. Removes any previously drawn route/marker first (don't stack them on repeated selection).
- Optional stretch goal only if time remains: attempt an OSRM public demo routing call (`router.project-osrm.org`) and fall back silently to the straight line on any failure or timeout — never block the UI on this.

### Wiring (`js/app.js`)
- Initialize the map once user location is known (after Unit 02).
- On shelter card selection (from Unit 03), call `showShelterRoute`.

## Dependencies

- Leaflet (already loaded via CDN in Unit 01).

## Verify When Done

- [ ] Map renders centered near the user's location.
- [ ] Selecting a shelter card shows both markers and a connecting line.
- [ ] Selecting a different shelter updates the map instead of stacking old markers/lines.
- [ ] No console errors if OSRM stretch goal is attempted and fails — falls back cleanly to the straight line.
