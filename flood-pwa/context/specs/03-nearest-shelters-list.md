# Unit 03: Nearest Shelters List

## Goal

Compute real distances from the user's location to every shelter using the Haversine formula, and render the 3-5 nearest as tappable cards, sorted ascending by distance.

## Design

Per `ui-context.md`: scrollable list of cards in `#shelters-section`, each showing shelter name, distance (e.g., "1.2 km"), tipo (translated to a friendly Portuguese label: escola/igreja/centro comunitário), and capacidade. Cards are large tap targets; selected card gets a visible highlighted state.

## Implementation

### `js/distance.js`
- `haversineDistanceKm(lat1, lng1, lat2, lng2)`: pure function, standard Haversine formula, returns kilometers.
- `nearestShelters(userLocation, shelters, count = 5)`: maps each shelter to `{ ...shelter, distanceKm }`, sorts ascending, returns the top `count` (default 5, but only render 3 if that reads cleaner on small screens — use judgment, list should not feel cramped).

### Rendering (`js/app.js`)
- After user location and shelter data are both available, call `nearestShelters` and render the cards into `#shelters-section`.
- Each card has a `data-shelter-id` attribute and a click/tap handler that sets the "selected shelter" in app state and triggers Unit 04's map update (map function can be a no-op/stub until Unit 04 exists).

## Dependencies

- None new.

## Verify When Done

- [ ] `haversineDistanceKm` and `nearestShelters` are pure (no DOM access) and can be sanity-checked by calling them directly in the console.
- [ ] The rendered list is correctly sorted nearest-first.
- [ ] Distances shown match what `haversineDistanceKm` computes.
- [ ] Tapping a card visually marks it as selected.
