# Project Overview

## What This Is

A mobile-first PWA that helps a person in a flood-prone Mozambican community understand their current flood risk, find the nearest emergency shelters, and see a route to the one they choose. Built for a live hackathon demo in ~1 hour, in Portuguese, on a slow 3G connection, with no backend and no external API keys.

## Goals

1. Show the user their approximate location and a color-coded flood risk level within seconds of opening the app.
2. Let the user see the 3-5 nearest shelters, ranked by real distance (Haversine), not guesswork.
3. Let the user pick a shelter and see a route to it on a map.
4. Work end-to-end with zero configuration — open `index.html` or run one static server command.
5. Be demoable live to a judge on a phone or laptop with no internet dependency beyond map tiles.

## Core User Flow

1. User opens the app on their phone.
2. Browser asks for geolocation permission; user accepts.
3. App shows the user's approximate position and a risk badge (Baixo / Médio / Alto / Crítico) with matching color.
4. App shows a ranked list of the 3-5 nearest shelters (name, distance, type, capacity).
5. User taps a shelter.
6. Map shows the user's position, the shelter, and a line between them.
7. (Demo-only) User can open a hidden risk selector to change the displayed risk level live for the judges.

## Features

### Risk Display
- Geolocation request and display of approximate coordinates/zone.
- Risk level (Baixo/Médio/Alto/Crítico) read from a local mock JSON file.
- Color coding: green / yellow / orange / red.
- Hidden dev-only dropdown to switch risk level live during the demo.

### Shelter Finder
- Local JSON list of 8-10 fictional shelters with real, plausible coordinates in a real Mozambican flood-prone area (e.g., Búzi, Beira).
- Haversine distance calculation from user location to every shelter.
- Sorted list of the nearest 3-5, showing name, distance, type (school/church/community center), and capacity.

### Route Display
- Leaflet.js + OpenStreetMap tile map.
- On shelter selection: markers for user and shelter, straight line between them (OSRM real routing is a stretch goal only if time allows).

## In Scope

- Geolocation, risk badge, shelter list, Haversine ranking, map with straight-line route.
- Mock JSON data for shelters and risk level.
- Portuguese UI, mobile-first, large tap targets, works on slow 3G.
- Single-command or zero-command local run; deployable to Vercel/Netlify/GitHub Pages as static files.

## Out of Scope (explicitly — do not build, not even as a mock)

- Any SMS/USSD flow, simulator, or telecom gateway integration (Africa's Talking, Twilio, etc.). Mention only as future work in the README.
- Real INAM weather data integration or scraping.
- Any machine learning / prediction model.
- Admin panel for NGOs/municipalities.
- User accounts, auth, or a backend/database of any kind.

## Success Criteria

1. Opening the app on a phone triggers a geolocation prompt and then shows a risk badge with the correct color.
2. The nearest-shelters list shows the correct 3-5 shelters, correctly sorted by real Haversine distance.
3. Selecting a shelter renders a map with both points and a connecting route.
4. The whole thing runs from static files with no build step and no API keys.
5. README clearly separates real / mocked / out-of-scope, in Portuguese.
