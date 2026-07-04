# UI Context

## Theme

Clean, high-contrast, mobile-first. Optimized for outdoor visibility and one-handed use on a low-end phone. Not a "dark technical workspace" theme — this is a public safety tool, so it should read as calm, clear, and trustworthy, with color reserved almost entirely for risk signaling.

## Colors

Defined as CSS custom properties in `css/styles.css`. No hardcoded hex values in HTML or JS.

| Role              | CSS Variable       | Value     |
| ----------------- | ------------------- | --------- |
| Page background   | `--bg`              | `#f7f8f7` |
| Card / surface     | `--surface`         | `#ffffff` |
| Primary text       | `--text-primary`    | `#1a1a1a` |
| Secondary text     | `--text-secondary`  | `#5a5a5a` |
| Primary action     | `--action`          | `#0f6e4c` |
| Risk: Baixo        | `--risk-low`        | `#2e9e44` |
| Risk: Médio        | `--risk-medium`     | `#e6b800` |
| Risk: Alto         | `--risk-high`       | `#e07b1f` |
| Risk: Crítico      | `--risk-critical`   | `#d32f2f` |
| Border             | `--border`          | `#e0e0e0` |

Risk colors always pair with the Portuguese word (never color alone), for accessibility.

## Typography

System font stack (`-apple-system, Segoe UI, Roboto, sans-serif`) — no web font loading, to keep the app fast on 3G. Minimum body text size 16px; risk badge and shelter names larger (18-20px) for readability at a glance.

## Layout Patterns

- Single-column, full-width mobile layout. No sidebar, no multi-panel desktop layout needed for the demo.
- Top: risk badge card (color background matching risk level, large text).
- Middle: scrollable list of nearest shelters as tappable cards (name, distance, tipo, capacidade).
- Bottom or on-selection: full-width Leaflet map showing user + selected shelter + route line.
- Buttons: minimum 44px tall, full-width on mobile, rounded corners (`border-radius: 12px`).
- Hidden demo risk-selector: a small, visually de-emphasized control (e.g., bottom-of-page `<details>` or a small gear icon) — not part of the main flow, but must not be truly hidden/removed since the judges' demo depends on it.

## Icons

Keep to simple unicode/emoji or minimal inline SVG for map markers (e.g., a pin), to avoid pulling in an icon library and its load time.

## Map Styling

- Leaflet default OSM tile layer.
- User marker: distinct color/icon from shelter markers.
- Selected shelter marker: highlighted/distinct from unselected shelters.
- Route line: solid, `--action` color, moderate width, drawn on top of tiles.
