# Design: Beej3D

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Shape of the first page: Bento Grid
- Theme: brand (vibe: "engineered deep-slate fabrication studio with sharp teal and lime signals")
- Axes: dark/grotesk-sans/chromatic-cyan · posture: restrained · modes: light+dark

## Tokens
`tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(15.5% 0.014 226);  --color-paper-2: oklch(20% 0.018 226);  --color-paper-3: oklch(24.5% 0.022 226);
  --color-ink: oklch(97% 0.006 220);  --color-ink-2: oklch(86% 0.015 225);  --color-muted: oklch(72% 0.022 225);  --color-rule: oklch(30% 0.024 225);
  --color-accent: oklch(86% 0.19 128);  --color-accent-ink: oklch(17% 0.03 145);  --color-brand: oklch(80% 0.135 205);  --color-focus: oklch(80% 0.14 205);
  --font-display: "Clash Grotesk", "Onest", ui-sans-serif, system-ui, sans-serif;  --font-body: "Onest", ui-sans-serif, system-ui, sans-serif;  --font-outlier: "Onest", ui-sans-serif, system-ui, sans-serif;
  --radius-card: 4px;  --radius-pill: 999px;  --rule-hair: 1px;  --shadow-card: none;
}
```
Light mode overrides live in `tokens.css` via `light-dark()` synced to `meta[name="color-scheme"]`. The spacing scale, type scale, easings, and durations live in `tokens.css`.

## Controls
- Primary: solid lime `--color-accent` fill with `--color-accent-ink`, `--radius-card` (4px), 48px height. One filled primary per screen.
- Secondary: transparent fill, 1px `--color-rule-2` outline, `--color-ink`, same 4px radius and 48px height.

## Motion
- Character: brisk (functional hover contrast step, 1px active press, instant focus outline, zero ambient motion loops). Reduced motion collapses all transforms to instant or 150ms crossfade.

## Exports
`src/styles/tokens.css` and `src/styles/base.css` in this project.
