# Unit 02: Geolocation + Risk Screen

## Goal

On load, request geolocation, capture the user's coordinates (with a sane fallback if denied), and render a risk badge whose color and Portuguese label come from `data/risk.json`.

## Design

Per `ui-context.md`: risk badge is a full-width card at the top, background color = the risk color variable matching the current risk level, large bold Portuguese text (e.g., "Risco: Alto"). Include the approximate zone name.

## Implementation

### `js/geolocation.js`
- `getUserLocation()`: wraps `navigator.geolocation.getCurrentPosition` in a Promise. On success, resolve `{ lat, lng }`. On error or if unsupported, resolve a fallback coordinate near the mock shelters (document the fallback coordinate as a constant) and log a Portuguese-language console warning.

### Risk badge rendering (`js/app.js`)
- On load: call `loadData()`, then `getUserLocation()`.
- Render into `#risk-section`: zone name, risk label, and apply the correct CSS class/variable for color based on `risco` value (`Baixo`/`Médio`/`Alto`/`Crítico`).

### Hidden demo risk selector
- A small `<details>` or de-emphasized control (see `ui-context.md`) with a `<select>` of the four risk levels. Changing it re-renders the risk badge live using the selected value, without re-fetching JSON.

## Dependencies

- None new.

## Verify When Done

- [ ] Browser prompts for geolocation on load.
- [ ] If granted, user coordinates are captured and available to later units.
- [ ] If denied, app still renders using the fallback coordinate, no crash.
- [ ] Risk badge shows the correct Portuguese label and background color for the current risk level.
- [ ] Hidden risk selector changes the badge color/label live.
