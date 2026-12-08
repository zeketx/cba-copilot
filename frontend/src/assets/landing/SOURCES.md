# Landing Page Assets — Sources & Licenses

## Monochrome Marble Cutouts

The decorative monochrome cutouts in this directory were **AI-generated** during T3 Code design sessions, knocked out from a pure white background to transparent WebP:

- `bust-cutout.webp` (341×480) — Isolated monochrome Greco-Roman marble bust cutout. AI-generated in T3 session.
- `bust-thinking-cutout.webp` (520×694) — AI-generated thinking-pose marble bust, hand to chin, transparent WebP. No logos or likenesses. Decorative.

## Athlete-ball hero art

- `athlete-ball-wide.webp` (1920×1080, desktop) and `athlete-ball-tall.webp` (1080×1350, mobile) — original AI-generated art from Designer's athlete-ball direction (2026-12-07): a classical marble athlete holding a basketball, cream and dark brown halftone on a burnt-orange field. No NBA or team logos.
- `bust-thinking-cutout.webp` is no longer used by the hero; it stays for now.

These assets do not contain NBA or team logos, player likenesses, or third-party trademarks. They are decorative (`alt=""`, `aria-hidden="true"`).

## Self-Hosted Typography (`frontend/public/fonts/`)

All web fonts are self-hosted as Latin `.woff2` files so the production Content Security Policy (`font-src 'self'`) holds with zero external network calls:

- **Inter** (`inter-latin-wght.woff2`, variable weight) — SIL Open Font License 1.1 (OFL). Hero lede and buttons.
- **Instrument Serif** (`instrument-serif-latin-normal.woff2`, `instrument-serif-latin-italic.woff2`) — SIL Open Font License 1.1 (OFL).
- **Instrument Sans** (`instrument-sans-latin-wght.woff2`) — SIL Open Font License 1.1 (OFL).
- **JetBrains Mono** (`jetbrains-mono-latin-wght.woff2`) — SIL Open Font License 1.1 (OFL).
