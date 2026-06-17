# Design System: Learn LMS Streaming

## 1. Visual Theme & Atmosphere
A restrained, gallery-airy interface with confident asymmetric layouts and fluid spring-physics motion. The atmosphere is clinical yet warm — focusing on content consumption without distractions, like a modern digital theater.

## 2. Color Palette & Roles
- **Canvas White** (#F9FAFB) — Primary background surface
- **Pure Surface** (#FFFFFF) — Card and container fill
- **Charcoal Ink** (#18181B) — Primary text, Zinc-950 depth
- **Muted Steel** (#71717A) — Secondary text, descriptions, metadata
- **Whisper Border** (rgba(226,232,240,0.5)) — Card borders, 1px structural lines
- **Cobalt Accent** (#2563EB) — Single accent for CTAs, active states, focus rings

## 3. Typography Rules
- **Display:** `Geist` — Track-tight, controlled scale, weight-driven hierarchy
- **Body:** `Geist` — Relaxed leading, 65ch max-width, neutral secondary color
- **Mono:** `JetBrains Mono` — For code, metadata, timestamps, high-density numbers
- **Banned:** Inter, generic system fonts for premium contexts. Serif fonts banned in dashboards.

## 4. Component Stylings
* **Buttons:** Flat, no outer glow. Tactile -1px translate on active. Accent fill for primary, ghost/outline for secondary.
* **Cards:** Generously rounded corners (1.5rem). Diffused whisper shadow. Used only when elevation serves hierarchy. High-density: replace with border-top dividers.
* **Inputs:** Label above, error below. Focus ring in accent color. No floating labels.
* **Loaders:** Skeletal shimmer matching exact layout dimensions. No circular spinners.
* **Empty States:** Composed, illustrated compositions — not just "No data" text.

## 5. Layout Principles
Grid-first responsive architecture. Asymmetric splits for Hero sections.
Strict single-column collapse below 768px. Max-width containment (1400px).
No flexbox percentage math. Generous internal padding.

## 6. Motion & Interaction
Spring physics for all interactive elements (stiffness: 100, damping: 20).
Staggered cascade reveals for course lists. Perpetual micro-loops on active dashboard components.
Hardware-accelerated transforms only.

## 7. Anti-Patterns (Banned)
- No emojis anywhere
- No `Inter` font
- No generic serif fonts
- No pure black (`#000000`)
- No neon glows or oversaturated accents
- No 3-column equal grids
- No AI copywriting clichés
- No generic placeholder names
- No broken image links
- No overlapping elements
