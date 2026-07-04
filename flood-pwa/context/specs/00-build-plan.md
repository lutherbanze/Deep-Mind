# Build Plan

Five units, in order. Sized for a 1-hour build — this is the "small project needs fewer units" case, matching the priority order already defined in the original brief.

| # | Unit | Produces | Depends on |
|---|------|----------|------------|
| 01 | Scaffold + mock data | `index.html`/CSS/JS skeleton, `data/shelters.json`, `data/risk.json` loading and logged to console | — |
| 02 | Geolocation + risk screen | Geolocation prompt, coordinates captured, risk badge rendered with correct color from `risk.json`, hidden risk selector | Unit 01 |
| 03 | Nearest shelters list | Haversine distance calc, sorted list of 3-5 nearest shelters rendered as tappable cards | Unit 01, 02 |
| 04 | Map + route | Leaflet map, user + shelter markers, straight-line route on shelter selection | Unit 01–03 |
| 05 | Polish + README | Mobile-first visual pass, README.md (PT) with real/mock/out-of-scope sections | Unit 01–04 |

If time runs out, stop after whichever unit is complete — per `project-overview.md`, the priority order is: risk screen → shelter list → map/route → polish. Unit 01 is a prerequisite for all of them and must always be done first.
