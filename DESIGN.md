# Design System — My Magical Unicorn: Rainbow Valley

## Visual Direction
- **Aesthetic**: Soft, sunlit, 3D-inspired storybook animation (warm fantasy illustration, pastel rainbow accents, luminous bokeh, tactile rounded geometry).
- **Audience**: Young children on iPad & Android tablets (landscape-first, 1280×800 reference resolution).
- **Zero Friction**: No ads, no logins, no dark patterns, no punishing timers, no emoji-as-game-art.

## Color Tokens
- `--rv-plum-ink`: `#352354` (primary readable ink on light/pastel surfaces)
- `--rv-plum-soft`: `#644d8a` (secondary label ink)
- `--rv-cream`: `#fffaf4` (warm storybook panel surface)
- `--rv-lavender-mist`: `#f4ebff` (soft backdrop tint)
- `--rv-violet-primary`: `#7c5ce6` (primary CTA & theme color)
- `--rv-rose-accent`: `#ff6ea8` (playful highlight & heart/care accent)
- `--rv-sun-gold`: `#ffb838` (stars, sparkles, golden horn glow)
- `--rv-aqua-spa`: `#46c8e8` (water & spa highlight)
- `--rv-mint-meadow`: `#49c68d` (confirm / garden / healthy state)

## Typography
- Display & UI font stack: `'Nunito', 'Quicksand', 'SF Pro Rounded', 'Hiragino Maru Gothic ProN', system-ui, -apple-system, sans-serif` (friendly rounded geometry with crisp legibility on iPadOS & Android without requiring external network fonts offline).
- Minimum touch target: `56px × 56px` CSS pixels for all primary child-facing controls.

## Layout & Safe Areas
- Landscape-first responsive shell using `100dvh` / `100vw` with `env(safe-area-inset-*)` padding.
- Phaser 3 canvas uses `Phaser.Scale.FIT` at `1280 × 800` inside a full-bleed ambient container so unicorns and game scenes never stretch or clip across `1024×768`, `1180×820`, `1280×800`, `1366×1024`, `1920×1080`, or `844×390`.
- Touch protections: `touch-action: none` on the game canvas, `user-select: none`, `-webkit-touch-callout: none`, `overscroll-behavior: none`.
