# Unit 05: Polish + README

## Goal

Final mobile-first visual pass and a Portuguese README that clearly separates real / mocked / out-of-scope work, plus run instructions.

## Design

No new visual language — apply `ui-context.md` consistently: check spacing, tap target sizes, color contrast, and that risk colors read correctly at a glance on a small screen.

## Implementation

### Visual pass
- Verify mobile layout at ~375px width: no horizontal scroll, no overlapping elements, risk badge and shelter cards fully readable.
- Confirm loading states (e.g., "A obter localização...", "A carregar abrigos...") appear in Portuguese while geolocation/data are pending, so the screen is never blank.

### `README.md` (root, in Portuguese)
Three clearly separated sections:
1. **Construído (real)** — geolocation, risk badge, Haversine shelter ranking, Leaflet map with route.
2. **Simulado (mock)** — `data/risk.json`, `data/shelters.json`, hidden risk selector for demo purposes.
3. **Fora de alcance** — SMS/USSD, integração com INAM, modelo de ML, painel administrativo — described as future work only.
- Include: how to run locally (e.g., `npx serve .` or `python -m http.server`, then open the printed URL on a phone/browser).

## Dependencies

- None new.

## Verify When Done

- [ ] No horizontal scroll or broken layout at mobile width.
- [ ] Loading states are visible in Portuguese, not a blank screen.
- [ ] `README.md` has the three required sections and run instructions, in Portuguese.
