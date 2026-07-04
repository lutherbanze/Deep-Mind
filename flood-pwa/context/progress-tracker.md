# Progress Tracker

Update this file after every unit. Keep entries short — this is a 1-hour build.

## Current Phase

- Build complete — ready for demo

## Current Goal

- Demo-readiness check (mobile layout, judge walkthrough)

## Completed

- Unit 01: scaffold + mock data (`index.html`, `css/styles.css`, `js/*.js`, `data/shelters.json`, `data/risk.json`)
- Unit 02: geolocation + risk screen, including hidden demo risk selector
- Unit 03: Haversine distance + nearest-5-shelters list, verified with a standalone Node sanity check
- Unit 04: Leaflet map with user/shelter markers and straight-line route, re-selection clears old markers/line correctly
- Unit 05: mobile-first polish pass + Portuguese README with real/mock/out-of-scope sections
- Unit 06: SIGHI integration (`js/sighi.js`) — app do cidadão do backend SIGHI. Risco ao vivo (modelo preditivo), envio de relatos por código geográfico (inteligência coletiva → triangulação), alertas ativos em tempo real (Socket.IO com fallback por polling). Gracioso: mantém o modo local offline intacto se o servidor não estiver acessível. Verificado com um harness Node contra o servidor a correr (nearest-code=Búzi 2110, risco ao vivo, relato→refino).

## In Progress

- None — units 01–06 done.

## Next Up

- Optional stretch only if time remains: OSRM public demo routing instead of straight line (see Architecture Decisions below — currently intentionally skipped).

## Open Questions

- None blocking. Shelter coordinates are plausible approximations around Búzi, not verified real addresses — acceptable for MVP per `project-overview.md`.

## Architecture Decisions

- Routing uses a straight line (Leaflet Polyline) between user and shelter for the MVP; OSRM public demo routing is a stretch goal only, time permitting.

## Session Notes

- This project is time-boxed to ~1 hour. If resuming in a new session, read this file plus `context/project-overview.md` and jump straight to whichever unit is next.
