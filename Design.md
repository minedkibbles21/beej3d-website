# Beej 3D Design System Specification

> **Design Intent:** Deliver a high-contrast, token-driven dark interface system for the Beej 3D marketing site that equips buyers, teams, and decision-makers to evaluate capabilities and convert with WCAG 2.2 AA accessibility and predictable engineering consistency.

---

## 1. Context and Goals

### 1.1 Brand and Surface Profile

| Attribute | Value |
| :--- | :--- |
| **Product / Brand** | Beej 3D |
| **Canonical URL** | `<yet to decide>` |
| **Target Audience** | Buyers, technical and product teams, and organizational decision-makers |
| **Product Surface** | Public marketing site |
| **Visual Style** | Clean, functional, implementation-oriented (high-contrast dark canvas with amber brand emphasis) |
| **Accessibility Target** | WCAG 2.2 Level AA (keyboard-first, visible focus, verified contrast, minimum target sizing) |
| **Writing Tone** | Concise, confident, implementation-focused |

### 1.2 Page Component Density Budget

Marketing templates **must** adhere to the baseline component density budget below to maintain scannability, predictable DOM complexity, and crisp conversion hierarchy:

| Component Family | Max Page Budget | Allocation Guidance |
| :--- | :--- | :--- |
| **Navigation (`navigation`)** | `2` landmarks per page | `1` primary header `<nav>` (top-level product/solutions/pricing routes) and `1` footer `<nav>` (documentation, legal, company links). |
| **Links (`links`)** | `45` per page | `<= 6` in primary header, `<= 15` in body/cards, `<= 24` in footer columns. |
| **Buttons (`buttons`)** | `20` per page | `<= 2` in header (primary CTA + mobile menu trigger), `<= 16` across hero/feature/pricing/FAQ controls, `<= 2` in footer/newsletter/modal triggers. |
| **Cards (`cards`)** | `6` per page | Max `6` discrete cards across capability, solution, or pricing grids (`1`–`3` columns depending on viewport). |

Teams **must** audit pages against these density ceilings before release. Any section proposing more than `6` cards or `45` links **should** consolidate items into progressive disclosures (tabs, accordions, or dedicated sub-routes) rather than expanding page clutter.

### 1.3 Governance and Rule Language

- Every non-negotiable requirement in this guide uses **"must"** or **"must not"**.
- Every recommended practice uses **"should"** or **"should not"**.
- Teams **should** prefer system consistency over local visual exceptions.
- Component specifications **must** reference semantic tokens exclusively; raw hex values and ad-hoc pixel exceptions **must not** appear in component styles.

---

## 2. Design Tokens and Foundations

All implementation styling **must** derive from a two-tier token architecture:
1. **Foundation Tokens (Locked Source Values):** Primitive measurements and brand colors. Teams **must not** edit or bypass these values.
2. **Semantic Tokens (Component API):** Role-mapped tokens referencing foundations (plus mathematically verified WCAG 2.2 state extensions). Component styles **must** consume semantic tokens exclusively.

### 2.1 Foundation Tokens (Locked)

#### Typography Foundations

| Token | Value | Notes |
| :--- | :--- | :--- |
| `font.family.primary` | `Onest` | Primary UI and display sans-serif typeface. |
| `font.family.stack` | `Onest, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Noto Sans JP, Hiragino Sans, Hiragino Kaku Gothic ProN, Meiryo, sans-serif` | Full cross-OS and CJK fallback stack. |
| `font.size.base` | `17px` | Default reading copy size. |
| `font.weight.base` | `400` | Default body weight. |
| `font.lineHeight.base` | `27.2px` | `1.6` line-height ratio on `17px` base. |
| `font.size.xs` | `12px` | Micro-captions, badges, legal metadata. |
| `font.size.sm` | `12.5px` | Secondary metadata, timestamps, helper text. |
| `font.size.md` | `13px` | Compact field labels, table headers, eyebrow tags. |
| `font.size.lg` | `13.33px` | Dense UI controls, form selects, footer links. |
| `font.size.xl` | `14px` | Header navigation links, compact action buttons. |
| `font.size.2xl` | `14.5px` | Form labels, tab labels, card eyebrow links. |
| `font.size.3xl` | `15px` | Primary button labels, dropdown items. |
| `font.size.4xl` | `15.5px` | Lead-in descriptions, card body copy. |

#### Color Palette Foundations

| Token | Value | Role |
| :--- | :--- | :--- |
| `color.surface.base` | `#000000` | Primary page canvas background. |
| `color.surface.raised` | `#111111` | Elevated containers, cards, modals, input wells. |
| `color.text.primary` | `#ffffff` | Primary headings, core copy, high-emphasis labels. |
| `color.text.secondary` | `#b8b8b8` | Supporting descriptions, card body copy, secondary nav. |
| `color.text.tertiary` | `#8a8a8a` | Muted metadata, captions, interactive control borders. |
| `color.text.inverse` | `#ffc107` | High-contrast amber brand accent / inverse emphasis. |

#### Spacing Foundations

| Token | Value | Primary Application |
| :--- | :--- | :--- |
| `space.1` | `2px` | Focus ring offset, hairline stroke spacing. |
| `space.2` | `5px` | Inline icon-to-label micro gap, badge vertical padding. |
| `space.3` | `7px` | Compact control vertical padding. |
| `space.4` | `8px` | Tight element gap, inline pill spacing. |
| `space.5` | `10px` | Input internal vertical padding, compact list gap. |
| `space.6` | `11px` | Button vertical inset base unit. |
| `space.7` | `12px` | Input horizontal padding, card meta gap. |
| `space.8` | `14px` | Default component gap, mobile container edge padding. |

#### Radius, Elevation, and Motion Foundations

| Token | Value | Primary Application |
| :--- | :--- | :--- |
| `radius.xs` | `3px` | Inline code badges, checkboxes, tight tags. |
| `radius.sm` | `10px` | Form inputs, compact buttons, dropdown menus, tooltips. |
| `radius.md` | `16px` | Cards, dialogs, media frames, alert banners. |
| `radius.lg` | `50px` | Pill CTAs, filter chips, pill-shaped navigation controls. |
| `shadow.1` | `rgba(0, 0, 0, 0.35) 0px 8px 26px 0px` | Elevated overlays, sticky nav bar, modals, dropdown popovers. |
| `motion.duration.instant` | `150ms` | Hover tint, active press feedback, focus ring snap. |
| `motion.duration.fast` | `200ms` | Button states, link underline transitions, tooltip reveal. |
| `motion.duration.normal` | `250ms` | Accordion expand/collapse, card lift, dropdown open. |
| `motion.duration.slow` | `300ms` | Drawer slide, modal enter/exit, route section reveal. |

---

### 2.2 Semantic Token Map and Derived Extensions

To keep all component rules free of raw hex values or undocumented spacing/typography overrides, all state colors, borders, display headings, and WCAG target sizes **must** reference the semantic tokens defined below.

#### Semantic Color Tokens (WCAG 2.2 Verified)

| Semantic Token | Maps To / Value | Verified Contrast and Usage Constraint |
| :--- | :--- | :--- |
| `semantic.surface.canvas` | `color.surface.base` (`#000000`) | Default viewport background. |
| `semantic.surface.raised` | `color.surface.raised` (`#111111`) | Card, header, drawer, input default surface. |
| `semantic.surface.hover` | `#1a1a1a` (derived step) | Interactive dark surface hover. Verified `17.4:1` (`text.primary`), `8.77:1` (`text.secondary`), `5.04:1` (`text.muted`), `10.68:1` (`text.accent`). |
| `semantic.surface.active` | `#1c1c1c` (derived step) | Interactive dark surface pressed. Verified `4.94:1` (`text.muted`), `8.59:1` (`text.secondary`), `10.45:1` (`text.accent`). |
| `semantic.surface.accent` | `color.text.inverse` (`#ffc107`) | Primary CTA fill and active indicator. **Must** pair with `semantic.text.onAccent` (`12.88:1`). |
| `semantic.surface.accentHover` | `#ffd54f` (derived tint) | Primary CTA hover fill. Verified `14.88:1` with `semantic.text.onAccent`. |
| `semantic.surface.accentActive` | `#e0a800` (derived shade) | Primary CTA active/pressed fill. Verified `9.77:1` with `semantic.text.onAccent`. |
| `semantic.surface.backdrop` | `rgba(0, 0, 0, 0.85)` | Modal/drawer dimming veil over `semantic.surface.canvas`. |
| `semantic.surface.error` | `#291111` (derived error well) | Error banner and invalid input well. Verified `17.76:1` (`text.primary`), `7.78:1` (`text.error`), `5.14:1` (`text.muted`). |
| `semantic.surface.success` | `#0d2616` (derived success well) | Confirmation banner fill. Verified `16.08:1` (`text.primary`), `9.23:1` (`text.success`), `4.66:1` (`text.muted`). |
| `semantic.text.primary` | `color.text.primary` (`#ffffff`) | `21:1` on canvas, `18.88:1` on raised. |
| `semantic.text.secondary` | `color.text.secondary` (`#b8b8b8`) | `10.59:1` on canvas, `9.52:1` on raised. |
| `semantic.text.muted` | `color.text.tertiary` (`#8a8a8a`) | `6.08:1` on canvas, `5.47:1` on raised. **Must not** sit on surfaces brighter than `semantic.surface.active`. |
| `semantic.text.accent` | `color.text.inverse` (`#ffc107`) | `12.88:1` on canvas, `11.58:1` on raised. Use for links, active nav markers, KPI highlights. |
| `semantic.text.onAccent` | `color.surface.base` (`#000000`) | **Mandatory** foreground on `semantic.surface.accent*` (`12.88:1`). Light foreground text on accent fill (`1.63:1`) **must not** be used. |
| `semantic.text.disabled` | `color.text.tertiary` (`#8a8a8a`) | Preserves `>= 4.94:1` readability across dark surfaces; differentiate disabled controls via `semantic.border.subtle` and `cursor: not-allowed`. |
| `semantic.text.error` | `#ff8a80` (derived error text) | `9.2:1` on canvas, `8.27:1` on raised, `7.78:1` on `semantic.surface.error`. |
| `semantic.text.success` | `#4ade80` (derived success text) | `12.05:1` on canvas, `10.84:1` on raised, `9.23:1` on `semantic.surface.success`. |
| `semantic.border.subtle` | `#696969` (derived divider) | Non-interactive card boundaries and dividers (`3.83:1` on canvas, `3.44:1` on raised; passes WCAG 2.2 SC 1.4.11 `3:1`). |
| `semantic.border.control` | `color.text.tertiary` (`#8a8a8a`) | Default input and secondary button border (`6.08:1` on canvas, `5.47:1` on raised). |
| `semantic.border.strong` | `color.text.secondary` (`#b8b8b8`) | Hover border on inputs and secondary buttons (`10.59:1` on canvas, `9.52:1` on raised). |
| `semantic.border.accent` | `color.text.inverse` (`#ffc107`) | Active/selected border and focus indicator (`12.88:1` on canvas, `11.58:1` on raised). |
| `semantic.border.error` | `#ff6b6b` (derived error stroke) | Error input and alert border (`7.57:1` on canvas, `6.8:1` on raised, `6.4:1` on `semantic.surface.error`). |
| `semantic.focus.ring` | `color.text.inverse` (`#ffc107`) | `2px solid` outline with `semantic.space.focusOffset`. On `semantic.surface.accent`, outer ring **must** use `semantic.text.primary` separated by a `semantic.surface.canvas` gap. |

#### Semantic Typography Tokens

| Semantic Token | Font Size Token / Formula | Line Height | Weight | Role |
| :--- | :--- | :--- | :--- | :--- |
| `semantic.type.caption` | `font.size.xs` (`12px`) | `1.5` | `400` | Legal notes, copyright, 3D viewport telemetry tags. |
| `semantic.type.meta` | `font.size.sm` (`12.5px`) | `1.52` | `400` | Helper text, error hints, timestamps. |
| `semantic.type.eyebrow` | `font.size.md` (`13px`) | `1.38` | `600` | Uppercase section tags, card category labels (`letter-spacing: 0.06em`). |
| `semantic.type.controlSm` | `font.size.lg` (`13.33px`) | `1.5` | `500` | Compact buttons, footer nav links, badges. |
| `semantic.type.nav` | `font.size.xl` (`14px`) | `1.43` | `500` | Primary header navigation items. |
| `semantic.type.label` | `font.size.2xl` (`14.5px`) | `1.52` | `500` | Form labels, tabs, card metadata links. |
| `semantic.type.button` | `font.size.3xl` (`15px`) | `1.33` | `600` | Primary and secondary CTA button labels. |
| `semantic.type.bodySm` | `font.size.4xl` (`15.5px`) | `1.55` | `400` | Card body paragraphs, modal descriptions, desktop input text. |
| `semantic.type.body` | `font.size.base` (`17px`) | `font.lineHeight.base` (`27.2px`) | `font.weight.base` (`400`) | Hero subcopy, prose paragraphs, mobile input text, FAQ answers. |
| `semantic.type.h3` | `calc(font.size.base * 1.25)` (`21.25px`) | `1.3` | `600` | Card titles, sub-section headings. |
| `semantic.type.h2` | `clamp(calc(font.size.base * 1.5), 2.5vw, calc(font.size.base * 2))` (`25.5px`–`34px`) | `1.2` | `600` | Marketing section headings. |
| `semantic.type.h1` | `clamp(calc(font.size.base * 2), 4.2vw, calc(font.size.base * 3.25))` (`34px`–`55.25px`) | `1.12` | `700` | Hero headline (`max-width: 18ch`). |

> **Rule:** Display headings (`h1`–`h3`) **must** scale proportionally from `font.size.base` rather than using arbitrary pixel values.

#### Semantic Spacing, Sizing, Radius, and Motion Tokens

All component dimensions, borders, gaps, and WCAG target sizes **must** compose strictly from locked foundation tokens:

| Semantic Token | Composition | Resolved Value | Usage |
| :--- | :--- | :--- | :--- |
| `semantic.border.widthThin` | `calc(space.1 / 2)` | `1px` | Standard border width for cards, inputs, and secondary buttons. |
| `semantic.border.widthFocus` | `space.1` | `2px` | Focus indicator ring thickness, error border, active underline. |
| `semantic.space.focusOffset` | `space.1` | `2px` | `outline-offset` on `:focus-visible`. |
| `semantic.space.micro` | `space.2` | `5px` | Icon-to-text inline gap in compact pills/badges, footer link vertical pad. |
| `semantic.space.compactY` | `space.3` | `7px` | Compact button vertical padding. |
| `semantic.space.tight` | `space.4` | `8px` | Label-to-input gap, button icon-to-label gap, adjacent control separation. |
| `semantic.space.controlY` | `space.5` | `10px` | Input vertical padding. |
| `semantic.space.buttonY` | `space.6` | `11px` | Standard button vertical padding. |
| `semantic.space.controlX` | `space.7` | `12px` | Input horizontal padding, compact card padding. |
| `semantic.space.gap` | `space.8` | `14px` | Default stack gap, mobile viewport gutter. |
| `semantic.space.buttonX` | `calc(space.5 * 2)` | `20px` | Standard button horizontal padding. |
| `semantic.space.gridGap` | `calc(space.7 * 2)` | `24px` | Card grid column and row gap, compact card padding. |
| `semantic.space.cardPad` | `calc(space.8 * 2)` | `28px` | Standard card and dialog internal padding. |
| `semantic.space.sectionSm` | `calc(space.8 * 3)` | `42px` | Mobile vertical section padding. |
| `semantic.space.sectionLg` | `calc(space.8 * 5)` | `70px` | Desktop vertical section padding. |
| `semantic.size.spinner` | `space.8` | `14px` | Inline loading spinner diameter. |
| `semantic.size.iconSm` | `calc(space.4 * 2)` | `16px` | Button/input icon size. |
| `semantic.size.iconMd` | `calc(space.5 * 2)` | `20px` | Header/modal icon size. |
| `semantic.size.targetMin` | `calc(space.7 * 2)` | `24px` | WCAG 2.2 SC 2.5.8 minimum target floor and checkbox visual box. |
| `semantic.size.targetCompact` | `calc(space.8 * 2 + space.4)` | `36px` | Compact desktop utility button height. |
| `semantic.size.targetTouch` | `calc(space.6 * 4)` | `44px` | Standard interactive button, nav link, and touch form control height. |
| `semantic.size.textareaMinH` | `calc(space.8 * 8)` | `112px` | Multi-line textarea minimum height. |
| `semantic.radius.micro` | `radius.xs` | `3px` | Checkboxes, keyboard shortcut tags, focus border radius on inline links. |
| `semantic.radius.control` | `radius.sm` | `10px` | Inputs, secondary rectangular buttons, menu panels, card media frames. |
| `semantic.radius.card` | `radius.md` | `16px` | Cards, dialogs, alert banners. |
| `semantic.radius.pill` | `radius.lg` | `50px` | Primary CTA pills, nav pill highlights, badges. |
| `semantic.elevation.overlay` | `shadow.1` | `rgba(0, 0, 0, 0.35) 0px 8px 26px 0px` | Elevated overlays, sticky nav bar, modals, dropdown popovers. |
| `semantic.motion.snap` | `motion.duration.instant` | `150ms` | Hover/active state transitions. |
| `semantic.motion.interactive` | `motion.duration.fast` | `200ms` | Focus ring, link underline, button transitions. |
| `semantic.motion.expand` | `motion.duration.normal` | `250ms` | Accordion, card elevation, menu popover. |
| `semantic.motion.overlay` | `motion.duration.slow` | `300ms` | Drawer slide, modal enter/exit. |

#### Responsive Breakpoints (Layout Grid)

| Breakpoint Token | Viewport Width | Target Behavior |
| :--- | :--- | :--- |
| `breakpoint.xs` | `< 380px` | Narrow mobile safety floor (`320px` WCAG reflow validation). |
| `breakpoint.sm` | `< 640px` | Single-column grids, stacked full-width CTAs, bottom-sheet modals. |
| `breakpoint.md` | `640px – 1023px` | Two-column card grids, mobile drawer navigation. |
| `breakpoint.lg` | `>= 1024px` | Three-column card grids, horizontal inline header navigation. |

### 2.3 Canonical CSS Custom Properties Reference

```css
:root {
  /* Typography Foundations */
  --font-family-primary: "Onest";
  --font-family-stack: Onest, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
  --font-size-xs: 12px;
  --font-size-sm: 12.5px;
  --font-size-md: 13px;
  --font-size-lg: 13.33px;
  --font-size-xl: 14px;
  --font-size-2xl: 14.5px;
  --font-size-3xl: 15px;
  --font-size-4xl: 15.5px;
  --font-size-base: 17px;
  --font-weight-base: 400;
  --font-line-height-base: 27.2px;

  /* Color Foundations */
  --color-text-primary: #ffffff;
  --color-text-secondary: #b8b8b8;
  --color-text-tertiary: #8a8a8a;
  --color-text-inverse: #ffc107;
  --color-surface-base: #000000;
  --color-surface-raised: #111111;

  /* Spacing Foundations */
  --space-1: 2px;
  --space-2: 5px;
  --space-3: 7px;
  --space-4: 8px;
  --space-5: 10px;
  --space-6: 11px;
  --space-7: 12px;
  --space-8: 14px;

  /* Radius, Shadow & Motion Foundations */
  --radius-xs: 3px;
  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 50px;
  --shadow-1: rgba(0, 0, 0, 0.35) 0px 8px 26px 0px;
  --motion-duration-instant: 150ms;
  --motion-duration-fast: 200ms;
  --motion-duration-normal: 250ms;
  --motion-duration-slow: 300ms;

  /* Semantic Surface & Foreground Tokens */
  --semantic-surface-canvas: var(--color-surface-base);
  --semantic-surface-raised: var(--color-surface-raised);
  --semantic-surface-hover: #1a1a1a;
  --semantic-surface-active: #1c1c1c;
  --semantic-surface-accent: var(--color-text-inverse);
  --semantic-surface-accent-hover: #ffd54f;
  --semantic-surface-accent-active: #e0a800;
  --semantic-surface-backdrop: rgba(0, 0, 0, 0.85);
  --semantic-surface-error: #291111;
  --semantic-surface-success: #0d2616;

  --semantic-text-primary: var(--color-text-primary);
  --semantic-text-secondary: var(--color-text-secondary);
  --semantic-text-muted: var(--color-text-tertiary);
  --semantic-text-accent: var(--color-text-inverse);
  --semantic-text-on-accent: var(--color-surface-base);
  --semantic-text-disabled: var(--color-text-tertiary);
  --semantic-text-error: #ff8a80;
  --semantic-text-success: #4ade80;

  /* Semantic Border & Focus Tokens */
  --semantic-border-subtle: #696969;
  --semantic-border-control: var(--color-text-tertiary);
  --semantic-border-strong: var(--color-text-secondary);
  --semantic-border-accent: var(--color-text-inverse);
  --semantic-border-error: #ff6b6b;
  --semantic-focus-ring: var(--color-text-inverse);
  --semantic-border-width-thin: calc(var(--space-1) / 2);
  --semantic-border-width-focus: var(--space-1);

  /* Semantic Typography Scale */
  --semantic-type-h1: clamp(calc(var(--font-size-base) * 2), 4.2vw, calc(var(--font-size-base) * 3.25));
  --semantic-type-h2: clamp(calc(var(--font-size-base) * 1.5), 2.5vw, calc(var(--font-size-base) * 2));
  --semantic-type-h3: calc(var(--font-size-base) * 1.25);

  /* Semantic Spacing, Sizing & Motion */
  --semantic-space-focus-offset: var(--space-1);
  --semantic-space-micro: var(--space-2);
  --semantic-space-compact-y: var(--space-3);
  --semantic-space-tight: var(--space-4);
  --semantic-space-control-y: var(--space-5);
  --semantic-space-button-y: var(--space-6);
  --semantic-space-control-x: var(--space-7);
  --semantic-space-gap: var(--space-8);
  --semantic-space-button-x: calc(var(--space-5) * 2);
  --semantic-space-grid-gap: calc(var(--space-7) * 2);
  --semantic-space-card-pad: calc(var(--space-8) * 2);
  --semantic-space-section-sm: calc(var(--space-8) * 3);
  --semantic-space-section-lg: calc(var(--space-8) * 5);
  --semantic-size-spinner: var(--space-8);
  --semantic-size-icon-sm: calc(var(--space-4) * 2);
  --semantic-size-icon-md: calc(var(--space-5) * 2);
  --semantic-size-target-min: calc(var(--space-7) * 2);
  --semantic-size-target-compact: calc(var(--space-8) * 2 + var(--space-4));
  --semantic-size-target-touch: calc(var(--space-6) * 4);
  --semantic-size-textarea-min-h: calc(var(--space-8) * 8);
  --semantic-ease-standard: cubic-bezier(0.2, 0, 0, 1);
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --motion-duration-instant: 0ms;
    --motion-duration-fast: 0ms;
    --motion-duration-normal: 0ms;
    --motion-duration-slow: 0ms;
  }
}
```

---

## 3. Component-Level Rules

Every component below **must** implement all seven required states (`default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `error`), consume semantic tokens exclusively, and satisfy keyboard, pointer, touch, responsive, and edge-case rules.

---

### 3.1 Navigation (`navigation` — Budget: 2 per page)

#### Anatomy
1. **Skip Link:** Visually hidden until `:focus-visible`; jumps directly to `#main-content`.
2. **Primary Header Navigation (`<nav aria-label="Primary">`):** Brand wordmark/logo link, horizontal nav list (`<= 6` top-level links), primary action CTA button, and mobile drawer toggle button (`< breakpoint.lg`).
3. **Footer Navigation (`<nav aria-label="Footer">`):** Brand summary, structured route columns (`<= 24` links total across columns), and legal/status baseline.

#### Variants
- `header-sticky`: Sticky top bar with `semantic.surface.canvas` (shifting to `semantic.surface.raised` on scroll) + `semantic.elevation.overlay` + `semantic.border.widthThin solid semantic.border.subtle` bottom rule.
- `footer-structured`: Multi-column grid on `semantic.surface.raised` bounded by top `semantic.border.widthThin solid semantic.border.subtle`.

#### Typography and Spacing Tokens
- Header nav link: `semantic.type.nav`, `padding: semantic.space.tight semantic.space.controlX`, `min-height: semantic.size.targetTouch`.
- Footer nav link: `semantic.type.controlSm`, `min-height: semantic.size.targetMin`, separated by `semantic.space.tight` vertical gap so stacked targets never crowd.
- Nav container horizontal padding: `semantic.space.gap` (`< breakpoint.sm`) expanding to `semantic.space.cardPad` (`>= breakpoint.lg`).

#### State Matrix

| State | Visual and Semantic Token Behavior |
| :--- | :--- |
| **Default** | Surface `semantic.surface.canvas` (header) or `semantic.surface.raised` (footer); nav item text `semantic.text.secondary`; active route (`aria-current="page"`) **must** render `semantic.text.primary` with `semantic.border.widthFocus` `semantic.border.accent` bottom border. |
| **Hover** | Item text **must** shift to `semantic.text.primary` over `semantic.surface.hover` (`semantic.radius.control`) in `semantic.motion.interactive` without shifting font weight. |
| **Focus-Visible** | Outline `semantic.border.widthFocus solid semantic.focus.ring`, `outline-offset: semantic.space.focusOffset`; sticky header **must** apply `scroll-padding-top` matching header height so focused page anchors stay unobstructed. |
| **Active** | Item surface shifts to `semantic.surface.active`; text `semantic.text.accent`. |
| **Disabled** | Unavailable route **must** omit `href`, set `aria-disabled="true"`, render `semantic.text.disabled`, optional `semantic.type.caption` status badge, and `cursor: not-allowed`. |
| **Loading** | Route-transition indicator (`semantic.border.widthFocus` top progress bar in `semantic.surface.accent`) or skeleton nav items in `semantic.surface.hover` with `aria-busy="true"`. |
| **Error** | Failed navigation config or auth-status fetch **must** render a non-blocking inline bar in `semantic.surface.error` (`border: semantic.border.widthThin solid semantic.border.error`, text `semantic.text.error`) paired with a retry `<button>`. |

#### Interactions
- **Keyboard:** `Tab` / `Shift+Tab` moves sequentially through skip link, brand link, nav links, CTA, and mobile toggle. `Enter` activates links; `Enter`/`Space` toggles mobile drawer (`aria-expanded`). `Escape` **must** close an open mobile drawer or dropdown and return focus to the triggering button. While mobile drawer is open, focus **must** remain trapped inside the drawer.
- **Pointer:** Single click navigates or toggles drawer; hover triggers `semantic.surface.hover` without layout shift.
- **Touch:** Header links and mobile toggle **must** preserve `semantic.size.targetTouch` hit zones; tapping the drawer backdrop or close control **must** dismiss the drawer.

#### Responsive and Edge Cases
- **Breakpoints:** `< breakpoint.lg` collapses inline header links into a slide-in drawer (`semantic.motion.overlay`); `>= breakpoint.lg` displays horizontal links.
- **Long Content:** Nav labels **should** stay 1–2 words; overflow **must** use `white-space: nowrap` on desktop and wrap cleanly inside the mobile drawer (`overflow-y: auto`).
- **Empty State:** If secondary route lists return zero items, the empty column heading **must not** render and core static routes **must** remain accessible.

---

### 3.2 Links (`links` — Budget: 45 per page)

#### Anatomy
1. **Text Label:** Descriptive action or destination phrase.
2. **Optional Trailing Indicator:** Directional arrow or external-link icon (`aria-hidden="true"`), spaced by `semantic.space.micro`.

#### Variants
- `inline`: Embedded inside `semantic.type.body` or `semantic.type.bodySm` prose; underlined by default (`text-underline-offset: semantic.space.focusOffset`) so links never rely on color alone.
- `standalone`: Standalone action/resource link with trailing indicator; `min-height: semantic.size.targetTouch` when rendered outside prose paragraphs.
- `footer`: Compact directory link (`semantic.type.controlSm`) inside `<nav aria-label="Footer">`.

#### Typography and Spacing Tokens
- `inline`: Inherits surrounding `semantic.type.body` or `semantic.type.bodySm` with `font-weight: 500`.
- `standalone`: `semantic.type.label` or `semantic.type.button`.
- `footer`: `semantic.type.controlSm`, `padding-block: semantic.space.micro`.

#### State Matrix

| State | Visual and Semantic Token Behavior |
| :--- | :--- |
| **Default** | `inline`: `semantic.text.accent` with underline (`semantic.border.widthThin`). `standalone` / `footer`: `semantic.text.secondary` (or `semantic.text.primary` on cards). |
| **Hover** | Text shifts to `semantic.text.primary` (`standalone`/`footer`) or `semantic.surface.accentHover` (`inline`), underline thickens to `semantic.border.widthFocus` (`semantic.motion.interactive`), trailing icon translates horizontally by `+semantic.space.focusOffset`. |
| **Focus-Visible** | Outline `semantic.border.widthFocus solid semantic.focus.ring`, `outline-offset: semantic.space.focusOffset`, `border-radius: semantic.radius.micro`. |
| **Active** | Foreground shifts to `semantic.surface.accentActive` or `semantic.text.accent`. |
| **Disabled** | **Must** omit `href`, set `aria-disabled="true"`, render `semantic.text.disabled`, suppress underline/hover motion, and set `cursor: not-allowed`. |
| **Loading** | Async route prefetch or file preparation **must** replace trailing icon with an inline spinner (`semantic.size.spinner`) and set `aria-busy="true"`. |
| **Error** | Unavailable target **must** render an inline `semantic.text.error` badge or `semantic.surface.error` message with recovery guidance rather than failing silently. |

#### Interactions
- **Keyboard:** Focusable via `Tab`; activated exclusively via `Enter` (`<a>` native behavior). Links opening a new tab **must** inform screen-reader and keyboard users via visible cue or `aria-label` suffix `"(opens in new tab)"`.
- **Pointer:** `cursor: pointer`; transitions complete within `semantic.motion.interactive`.
- **Touch:** Standalone links **must** satisfy `semantic.size.targetTouch`; stacked footer links **must** preserve `>= semantic.size.targetMin` height plus `semantic.space.tight` separation.

#### Responsive and Edge Cases
- **Long Content:** Links in narrow viewports **must** wrap naturally (`overflow-wrap: anywhere`) rather than forcing horizontal page overflow.
- **Overflow:** Trailing icons **must** stay bound to the final word (`white-space: nowrap` on the final word-and-icon span) to avoid orphaned icons.
- **Empty State:** Links with an empty label or missing `href` **must not** render in the DOM.

---

### 3.3 Buttons (`buttons` — Budget: 20 per page)

#### Anatomy
1. **Container:** Native `<button>` (navigation styled as CTA **should** reserve `<a role="button">` only when routing to a URL).
2. **Optional Leading/Trailing Icon:** Size `semantic.size.iconSm` (`aria-hidden="true"`), separated by `semantic.space.tight`.
3. **Text Label:** Action verb + noun in `semantic.type.button` or `semantic.type.controlSm`.
4. **Loading Indicator:** Inline spinner (`semantic.size.spinner`) with `aria-busy="true"`.

#### Variants
- `primary`: High-emphasis conversion CTA (`semantic.surface.accent` fill, `semantic.text.onAccent` label, `semantic.radius.pill`).
- `secondary`: Alternative action (`semantic.surface.raised` fill, `semantic.border.widthThin solid semantic.border.control`, `semantic.text.primary` label, `semantic.radius.control`).
- `ghost`: Low-emphasis utility control (`transparent` fill, `semantic.text.secondary` label, `semantic.radius.control`).
- `icon`: Square `semantic.size.targetTouch` × `semantic.size.targetTouch` control (`semantic.surface.raised`, `semantic.border.widthThin solid semantic.border.control`, `semantic.radius.control`). **Must** include an explicit `aria-label`.

#### Typography and Spacing Tokens
- Standard (`md`): `min-height: semantic.size.targetTouch`, `padding: semantic.space.buttonY semantic.space.buttonX`, `semantic.type.button`.
- Compact (`sm`, desktop utility only): `min-height: semantic.size.targetCompact`, `padding: semantic.space.compactY semantic.space.controlX`, `semantic.type.controlSm`. **Must** expand to `semantic.size.targetTouch` under `@media (pointer: coarse)`.

#### State Matrix

| State | Primary Variant | Secondary / Ghost / Icon Variants |
| :--- | :--- | :--- |
| **Default** | Fill `semantic.surface.accent`, text `semantic.text.onAccent`, border `none`. | Fill `semantic.surface.raised` (or `transparent` for ghost), border `semantic.border.widthThin solid semantic.border.control` (none for ghost), text `semantic.text.primary` (or `semantic.text.secondary` for ghost). |
| **Hover** | Fill `semantic.surface.accentHover`, text `semantic.text.onAccent`, `semantic.elevation.overlay`. | Fill `semantic.surface.hover`, border `semantic.border.strong`, text `semantic.text.primary`. |
| **Focus-Visible** | Outer ring `semantic.border.widthFocus solid semantic.text.primary` separated by `semantic.space.focusOffset` `semantic.surface.canvas` gap so focus remains unmistakable against dark canvas and amber fill. | `semantic.border.widthFocus solid semantic.focus.ring`, `outline-offset: semantic.space.focusOffset`. |
| **Active** | Fill `semantic.surface.accentActive`, vertical press offset `semantic.space.focusOffset` in `semantic.motion.snap`. | Fill `semantic.surface.active`, border `semantic.border.accent`, vertical press offset `semantic.space.focusOffset`. |
| **Disabled** | Fill `semantic.surface.raised`, border `semantic.border.widthThin solid semantic.border.subtle`, text `semantic.text.disabled`, `cursor: not-allowed`. **Must not** reduce opacity below `4.5:1` text contrast. | Fill `semantic.surface.canvas`, border `semantic.border.widthThin solid semantic.border.subtle`, text `semantic.text.disabled`, `cursor: not-allowed`. |
| **Loading** | **Must** lock minimum width, display spinner in `semantic.text.onAccent`, set `aria-busy="true"` and `aria-disabled="true"` (retaining focus), and suppress duplicate submissions. | **Must** lock minimum width, display spinner in `semantic.text.accent`, set `aria-busy="true"` and `aria-disabled="true"`. |
| **Error** | Border `semantic.border.widthFocus solid semantic.border.error`; error guidance in `semantic.text.error` **must** link via `aria-describedby`. | Fill `semantic.surface.error`, border `semantic.border.widthThin solid semantic.border.error`, text `semantic.text.error`. |

#### Interactions
- **Keyboard:** `Tab` focuses; `Enter` or `Space` activates.
- **Pointer:** Single click activates; hover transitions in `semantic.motion.snap`.
- **Touch:** Minimum `semantic.size.targetTouch` hit zone with `>= semantic.space.tight` separation between adjacent buttons.

#### Responsive and Edge Cases
- **Responsive:** Button groups **must** stack vertically (`width: 100%`, `gap: semantic.space.gap`) below `breakpoint.sm`, transitioning to horizontal flex rows at `>= breakpoint.sm`.
- **Long Content:** Labels **should** stay 1–4 words; longer localized strings **must** wrap across two lines (`white-space: normal; text-align: center`) rather than clipping with `overflow: hidden`.
- **Empty State:** Buttons without visible text and without `aria-label` **must** fail CI accessibility linting.

---

### 3.4 Cards (`cards` — Budget: 6 per page)

#### Anatomy
1. **Media / 3D Preview Slot (Optional):** `16:9` or `4:3` frame clipped to `semantic.radius.control` with a static fallback poster.
2. **Eyebrow / Category Tag (Optional):** `semantic.type.eyebrow` badge or step label.
3. **Heading:** `semantic.type.h3` (`<h3>` or `<h2>` matching page outline).
4. **Body Summary:** Concise description (`semantic.type.bodySm` in `semantic.text.secondary`).
5. **Action Footer (Optional):** Dedicated `<button>` or `standalone` link pinned via `margin-top: auto`.

#### Variants
- `capability`: Non-interactive container presenting title, summary, and optional explicit inner action link.
- `interactive`: Single primary heading link using a stretched `::after` overlay so pointer clicks work across the card surface while assistive technology exposes one clean link (wrapping multiple interactive children inside an `<a>` **must not** occur).
- `tier`: Buyer plan / pricing comparison card with optional `semantic.border.accent` highlight for the recommended tier, structured spec list, and full-width CTA `<button>`.

#### Typography and Spacing Tokens
- Container padding: `semantic.space.cardPad` (`>= breakpoint.sm`), `semantic.space.gridGap` on narrow screens (`< breakpoint.sm`), and `semantic.space.gap` on ultra-narrow viewports (`< breakpoint.xs`).
- Internal stack gap: `semantic.space.gap`.
- Grid gap: `semantic.space.gridGap`.
- Outer radius: `semantic.radius.card`.

#### State Matrix

| State | Visual and Semantic Token Behavior |
| :--- | :--- |
| **Default** | Surface `semantic.surface.raised`, border `semantic.border.widthThin solid semantic.border.subtle`, shadow `none` (or `semantic.elevation.overlay` for highlighted tier). |
| **Hover** | `interactive` and `tier` cards only: surface `semantic.surface.hover`, border `semantic.border.widthThin solid semantic.border.strong`, `semantic.elevation.overlay`, subtle upward lift (`-semantic.space.focusOffset`, `0` under reduced motion) in `semantic.motion.expand`. Static `capability` cards **must not** lift on hover. |
| **Focus-Visible** | `semantic.border.widthFocus solid semantic.focus.ring` with `semantic.space.focusOffset` wrapping the interactive card container (`:has(:focus-visible)`) or the inner focused button/link. |
| **Active** | Interactive card shifts to `semantic.surface.active`, border `semantic.border.widthThin solid semantic.border.accent`, zero lift offset. |
| **Disabled** | Unavailable card **must** use `semantic.surface.canvas`, border `semantic.border.widthThin solid semantic.border.subtle`, text `semantic.text.disabled`, and `aria-disabled="true"` on inner actions. |
| **Loading** | **Must** preserve exact card aspect ratio and min-height; render skeleton blocks in `semantic.surface.hover` with `aria-busy="true"` and screen-reader status text. |
| **Error** | Failed dynamic card preview/data **must** render `semantic.surface.error`, border `semantic.border.widthThin solid semantic.border.error`, message in `semantic.text.error`, and a `secondary` retry `<button>`. |

#### Interactions
- **Keyboard:** `Tab` **must** stop only on true interactive descendants (heading link or CTA button). Card wrappers **must not** carry `tabindex="0"` or non-semantic click handlers.
- **Pointer:** `cursor: pointer` applies solely to `interactive` single-link cards.
- **Touch:** Inner action triggers **must** meet `semantic.size.targetTouch`; touch scrolling over card media **must not** hijack vertical page scroll.

#### Responsive and Edge Cases
- **Grid Columns:** `1` column (`< breakpoint.sm`), `2` columns (`breakpoint.md`), `3` columns (`breakpoint.lg`) — balancing the `6`-card ceiling cleanly across `6×1`, `3×2`, or `2×3` grids with zero orphan slots.
- **Long Content:** Card headings wrap naturally; body descriptions **should** stay concise (`<= 160` characters) and grids **must** use `align-items: stretch` so sibling cards share equal height without overlapping footers.
- **Overflow:** Media/3D preview slots **must** enforce `overflow: hidden` and `aspect-ratio: 16 / 9`.
- **Empty State:** Filtered card grids with zero matches **must** render one full-width empty container (`semantic.surface.raised`, dashed `semantic.border.control`) explaining the empty state and offering a filter-reset `<button>`.

---

### 3.5 Form Controls and Lead-Capture Inputs

Used for buyer demo requests, team onboarding inquiries, and quote forms.

#### Anatomy
1. **Visible Label (`<label for>`):** Persistent text above the input (`semantic.type.label`, `semantic.text.primary`), using explicit `(optional)` text on non-required fields.
2. **Input / Select / Textarea / Checkbox:** Native HTML form control (`semantic.radius.control` for inputs/selects, `semantic.radius.micro` for checkboxes).
3. **Helper / Error Slot (`aria-describedby`):** Reserved message line (`semantic.type.meta`) positioned beneath the control.

#### Variants
- `input` (`text`, `email`, `url`): Minimum height `semantic.size.targetTouch`.
- `textarea`: Minimum height `semantic.size.textareaMinH`, `resize: vertical`.
- `select`: Minimum height `semantic.size.targetTouch` with high-contrast trailing chevron (`semantic.size.iconSm`).
- `checkbox`: `semantic.size.targetMin` visual indicator centered inside a `semantic.size.targetTouch` hit wrapper.

#### Typography and Spacing Tokens
- Label: `semantic.type.label`, bottom gap `semantic.space.tight`.
- Control text: `semantic.type.bodySm` on desktop (`>= breakpoint.sm`) and `semantic.type.body` on mobile (`< breakpoint.sm`) to prevent browser zoom on focus; padding `semantic.space.controlY semantic.space.controlX`.
- Helper/Error text: `semantic.type.meta`, top gap `semantic.space.micro`.

#### State Matrix

| State | Visual and Semantic Token Behavior |
| :--- | :--- |
| **Default** | Surface `semantic.surface.raised`, border `semantic.border.widthThin solid semantic.border.control`, text `semantic.text.primary`, placeholder `semantic.text.muted`. |
| **Hover** | Surface `semantic.surface.hover`, border `semantic.border.widthThin solid semantic.border.strong` in `semantic.motion.snap`. |
| **Focus-Visible** | Border `semantic.border.widthThin solid semantic.border.accent` plus outer `semantic.border.widthFocus solid semantic.focus.ring` at `semantic.space.focusOffset`. |
| **Active** | Caret uses `semantic.text.accent`, surface `semantic.surface.raised`, border `semantic.border.accent`. |
| **Disabled** | Surface `semantic.surface.canvas`, border `semantic.border.widthThin solid semantic.border.subtle`, text `semantic.text.disabled`, native `disabled` (or `aria-disabled="true"`). |
| **Loading** | During submission or async lookup, fields **must** lock via `readOnly` + `aria-busy="true"` and display status text in `semantic.text.muted`. |
| **Error** | Surface `semantic.surface.error`, border `semantic.border.widthFocus solid semantic.border.error`, `aria-invalid="true"`, inline message in `semantic.text.error` prefixed with `"Error: "` (never color alone). Multi-field submission failures **must** render a focusable summary linking to every invalid field. |

#### Interactions
- **Keyboard:** `Tab` navigates controls; `Space` toggles checkboxes; `ArrowUp`/`ArrowDown` navigates `<select>`; `Enter` submits forms (except inside `<textarea>`). On validation failure, focus **must** move programmatically to the error summary or first invalid input.
- **Pointer:** Clicking `<label>` focuses its bound control.
- **Touch:** All inputs and checkbox wrappers **must** meet `semantic.size.targetTouch` height (`>=` touch floor) with `semantic.space.tight` spacing between stacked fields.

#### Responsive and Edge Cases
- **Responsive:** Two-column field rows (`gap: semantic.space.gap`) **must** collapse to single-column stacks below `breakpoint.sm`.
- **Long Content:** Validation hints wrap cleanly; overflowing input strings scroll horizontally inside the control without widening the parent form.
- **Empty State:** Placeholders **must not** substitute for visible `<label>` elements; blank required fields on submit **must** produce actionable format examples.

---

### 3.6 Feedback, Disclosure, and Overlay Primitives

Covers FAQ accordions, status banners, and dialogs (such as interactive 3D model lightboxes and demo schedulers).

#### Anatomy
1. **Trigger / Header:** Native `<button aria-expanded>` (accordion) or modal trigger button, or status icon + title.
2. **Content Panel / Dialog:** Native `<dialog>` (`aria-modal="true"`) or collapsible region (`role="region"` / `role="status"` / `role="alert"`).
3. **Dismiss / Close Button (Overlays and Dismissible Banners):** `icon` button (`semantic.size.targetTouch`) with explicit `aria-label="Close dialog"`.

#### Typography and Spacing Tokens
- Accordion trigger: `semantic.type.h3` or `semantic.type.body`, `min-height: semantic.size.targetTouch`, `padding: semantic.space.gap semantic.space.cardPad`.
- Banner text: `semantic.type.bodySm`, `padding: semantic.space.gap semantic.space.controlX`, `semantic.radius.card`.
- Dialog container: `semantic.surface.raised`, `semantic.border.widthThin solid semantic.border.strong`, `semantic.radius.card`, `semantic.elevation.overlay`, `padding: semantic.space.cardPad`.

#### State Matrix

| State | Visual and Semantic Token Behavior |
| :--- | :--- |
| **Default** | Surface `semantic.surface.raised`, border `semantic.border.widthThin solid semantic.border.subtle`; modal backdrop uses `semantic.surface.backdrop`. |
| **Hover** | Accordion headers and close controls shift to `semantic.surface.hover` + `semantic.border.strong`. |
| **Focus-Visible** | `semantic.border.widthFocus solid semantic.focus.ring` at `semantic.space.focusOffset`; opening a dialog **must** immediately shift focus inside the dialog header or first interactive control. |
| **Active** | Trigger press shifts to `semantic.surface.active`; expanded disclosure chevron rotates `180deg` in `semantic.motion.expand` (`0ms` under reduced motion). |
| **Disabled** | Unavailable disclosure trigger uses `aria-disabled="true"`, `semantic.text.disabled`, and `cursor: not-allowed`. |
| **Loading** | Lazy-loaded 3D dialog **must** display a centered spinner (`semantic.size.iconMd`), `aria-live="polite"` loading status, and static poster preview until ready. |
| **Error** | WebGL failure or failed async action **must** render `semantic.surface.error`, `semantic.border.widthThin solid semantic.border.error`, `semantic.text.error`, and a fallback static render or retry button. |

#### Interactions
- **Keyboard:** Accordions toggle via `Enter`/`Space`; dialogs **must** trap `Tab`/`Shift+Tab`, close on `Escape`, and restore focus to the originating trigger element.
- **Pointer:** Backdrop click dismisses non-destructive overlays; close button dismisses any overlay.
- **Touch:** Close control **must** meet `semantic.size.targetTouch`; internal dialog scroll **must** isolate background scrolling (`overscroll-behavior: contain`).

#### Responsive and Edge Cases
- **Responsive:** Dialogs center on `>= breakpoint.sm` and convert to full-width bottom sheets or full-screen views below `breakpoint.sm`.
- **Long Content:** Dialog content **must** scroll internally (`max-height: 85dvh; overflow-y: auto`) while preserving a sticky header and close button.
- **Empty State:** Empty alert containers or empty FAQ lists **must not** render visible chrome or empty boxed padding.

---

## 4. Accessibility Requirements and Testable Acceptance Criteria (WCAG 2.2 AA)

Every rule in this section **must** pass automated DOM checks and manual keyboard/screen-reader audits prior to release.

### 4.1 Contrast Compliance Matrix

| Semantic Pairing | Minimum WCAG 2.2 Ratio | Verified System Ratio | Status |
| :--- | :--- | :--- | :--- |
| `semantic.text.primary` on `canvas` / `raised` / `hover` | `4.5:1` (normal) / `3.0:1` (large) | `21:1` / `18.88:1` / `17.4:1` | Pass (AAA) |
| `semantic.text.secondary` on `canvas` / `raised` / `hover` | `4.5:1` | `10.59:1` / `9.52:1` / `8.77:1` | Pass (AAA) |
| `semantic.text.muted` on `canvas` / `raised` / `hover` | `4.5:1` | `6.08:1` / `5.47:1` / `5.04:1` | Pass (AA) |
| `semantic.text.accent` on `canvas` / `raised` / `hover` | `4.5:1` | `12.88:1` / `11.58:1` / `10.68:1` | Pass (AAA) |
| `semantic.text.onAccent` on `surface.accent` / `Hover` / `Active` | `4.5:1` | `12.88:1` / `14.88:1` / `9.77:1` | Pass (AAA) |
| `semantic.text.error` on `surface.error` | `4.5:1` | `7.78:1` | Pass (AAA) |
| `semantic.text.success` on `surface.success` | `4.5:1` | `9.23:1` | Pass (AAA) |
| `semantic.border.subtle` / `control` / `focus` on dark surfaces | `3.0:1` (SC 1.4.11) | `3.44:1` / `5.47:1` / `11.58:1`+ | Pass (AA) |

### 4.2 Testable Acceptance Criteria (Pass / Fail Gates)

| ID | WCAG 2.2 Criterion | Testable Acceptance Check | Pass Condition | Fail Condition |
| :--- | :--- | :--- | :--- | :--- |
| **A11Y-01** | **1.4.3 Contrast (Minimum)** | Run axe-core / DevTools contrast audit across all 7 component states (`default` through `error`). | All normal text `>= 4.5:1` and large bold/display text `>= 3.0:1`. | Any light text over `semantic.surface.accent` (`1.63:1`) or `semantic.text.muted` on surfaces brighter than `semantic.surface.active`. |
| **A11Y-02** | **1.4.11 Non-text Contrast** | Measure input borders, button outlines, checkboxes, and state icons against adjacent surfaces. | Every active control boundary and status icon achieves `>= 3.0:1`. | Dark borderless inputs blending into `semantic.surface.canvas` or control borders `< 3.0:1`. |
| **A11Y-03** | **2.4.7 & 2.4.13 Focus Appearance** | Walk all interactive elements via `Tab` at `320px` and `1440px` viewports. | Every focused element renders `semantic.border.widthFocus` `semantic.focus.ring` at `semantic.space.focusOffset` with `>= 3.0:1` contrast. | `outline: none` without replacement, or focus lost inside closed/off-screen elements. |
| **A11Y-04** | **2.4.11 Focus Not Obscured** | Tab forward and backward past sticky header and floating bars. | Focused element remains 100% visible (`scroll-padding-top` >= sticky header height). | Sticky header overlaps any pixel of a focused control. |
| **A11Y-05** | **2.1.1 & 2.1.2 Keyboard & No Trap** | Complete entire page journey (nav, cards, forms, 3D preview dialog, footer) via keyboard only. | All actions operate with `Tab`, `Enter`, `Space`, `Esc`, and `Arrow` keys; `Escape` exits modals and 3D viewers. | Clickable `<div>` elements skipped by `Tab`, or WebGL canvas trapping keyboard focus. |
| **A11Y-06** | **2.5.8 Target Size (Minimum)** | Inspect bounding rects and spacing of buttons, icon controls, checkboxes, and standalone links. | Touch controls measure `>= semantic.size.targetTouch` (`44×44px`) and all non-prose targets `>= semantic.size.targetMin` (`24×24px`). | Adjacent compact buttons overlapping a `24px` circle or mobile CTA height `< 44px`. |
| **A11Y-07** | **1.4.10 Reflow & Zoom** | Validate page layout at `320px` CSS width and `200%` text zoom (`1440px` viewport). | Zero horizontal page scroll (`scrollWidth <= innerWidth`), zero overlapping or clipped text. | Horizontal overflow triggered by fixed widths, unbreakable strings, or overflowing cards. |
| **A11Y-08** | **2.2.2 & 2.3.3 Motion Control** | Enable `prefers-reduced-motion: reduce`; inspect transitions and 3D viewport animations. | Transition tokens collapse to `0ms`; auto-rotating 3D scenes pause automatically or expose a visible pause control. | Unpausable motion/parallax running longer than `5s`. |
| **A11Y-09** | **1.3.1 & 4.1.2 Landmarks & Semantics** | Inspect accessibility tree for `<header>`, `<= 2` `<nav>` landmarks, `<main>`, `<footer>`, and headings. | Exactly one `<h1>`; unique `aria-label` on both `<nav>` elements; sequential headings (`H1`->`H2`->`H3`). | Skipped heading levels, unlabeled icon buttons, or duplicate unlabeled `<nav>` landmarks. |

---

## 5. Content and Tone Standards

### 5.1 Voice Principles
- **Concise:** Lead with measurable engineering, workflow, or business outcomes; eliminate filler adjectives.
- **Confident:** Use direct active voice (`"Export production-ready meshes"` rather than `"You can potentially export..."`).
- **Implementation-Focused:** Address buyer, technical team, and decision-maker evaluation criteria (pipeline compatibility, file formats, security, deployment speed, team licensing).

### 5.2 Action Labeling Rules
- Interactive labels **must** clearly describe the destination or result of activation.
- Ambiguous standalone labels (`"Click here"`, `"Learn more"`, `"Submit"`, `"Go"`) **must not** be used. When multiple cards share an action pattern, each link/button **must** differentiate context visibly or via `aria-label`.

### 5.3 Copy Examples (Do vs. Don't)

| Surface / Element | Recommended Copy (Do) | Prohibited Copy (Don't) |
| :--- | :--- | :--- |
| **Hero Primary CTA** | `"Book a technical demo"` / `"Start 3D workspace"` | `"Get started now!"` / `"Click here"` |
| **Secondary Action Link** | `"Inspect WebGL pipeline specs"` | `"Learn more"` / `"Read more"` |
| **Navigation Labels** | `"Capabilities"`, `"Workflows"`, `"Pricing"`, `"Docs"` | `"Magic"`, `"Why Us?"`, `"Misc"` |
| **Card Summary** | `"Streamlines CAD-to-GLTF optimization with deterministic LOD targets for browser storefronts."` | `"Our revolutionary AI-powered next-gen 3D platform changes everything forever."` |
| **Form Submit Button** | `"Request team access"` | `"Submit"` / `"Send"` |
| **Inline Form Error** | `"Error: Enter a valid work email (e.g. alex@company.com)."` | `"Invalid input!"` |
| **Empty Filter State** | `"No case studies match 'Aerospace'. Clear filters to view all 6 deployments."` | `"Nothing found."` |

---

## 6. Anti-Patterns, Migration Notes, and Edge Cases

### 6.1 Prohibited Implementations (Anti-Patterns)

1. **Raw Hex Values in Components:** Components **must not** embed hardcoded hex colors; all colors **must** resolve via semantic tokens.
2. **Low-Contrast Text or Accent Pairings:** Foreground text on `semantic.surface.accent` **must** use `semantic.text.onAccent` (light foreground on amber fails at `1.63:1`), and `semantic.text.muted` **must not** sit on surfaces brighter than `semantic.surface.active`.
3. **Suppressed Focus Indicators:** `outline: none` or `outline: 0` without a compliant `:focus-visible` ring **must not** ship.
4. **One-Off Spacing or Typography Exceptions:** Arbitrary padding, radii, or font sizes outside Section 2 **must not** be introduced.
5. **Non-Semantic Interactive Elements:** Clickable `<div>`, `<span>`, or `<img>` elements without native `<button>`/`<a>` semantics **must not** be used.
6. **Budget Violations:** Exceeding `45` links, `20` buttons, `6` cards, or `2` navigation landmarks on a marketing page **must** block release sign-off.
7. **Incomplete State Definitions:** Components lacking explicit definitions for `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, and `error` **must not** be merged.
8. **3D Canvas Keyboard Hijacking:** Interactive 3D viewers **must not** trap `Tab` navigation or page scrolling; canvas interaction **must** expose an explicit opt-in toggle and `Escape` exit.

### 6.2 Migration Notes

- **Legacy / Ad-Hoc Styles to Semantic Tokens:** Teams migrating legacy CSS **should** map dark surfaces to `--semantic-surface-canvas` / `--semantic-surface-raised`, replace arbitrary margins/paddings with `space.1`–`space.8` compositions, and convert light text on amber fills to `--semantic-text-on-accent`.
- **Legacy Typography Normalization:** Body copy **must** normalize to `--font-size-base` (`--font-line-height-base`), and legacy custom headlines **should** adopt `--semantic-type-h1` through `--semantic-type-h3`.
- **TypeUI Skill Synchronization:** Foundation definitions inside `<!-- TYPEUI_SH_MANAGED_START --> ... <!-- TYPEUI_SH_MANAGED_END -->` in [SKILL.md](.agents/skills/design-system-beej-3d/SKILL.md) **must** remain synchronized with Section 2.1 of this guide.

### 6.3 Edge-Case Playbook

- **WebGL and Slow-Network Fallback:** 3D showcases **must** render an immediate `16:9` poster (`semantic.radius.control`, `semantic.surface.raised`), initialize WebGL asynchronously on visibility or interaction, and fall back cleanly if WebGL is unavailable.
- **Internationalization and CJK Scripts:** `font.family.stack` explicitly supports `Noto Sans JP`, `Hiragino Sans`, `Hiragino Kaku Gothic ProN`, and `Meiryo`; containers **must** permit multi-line wrapping without fixed pixel heights.
- **Forced Colors / High Contrast Mode:** Buttons, inputs, and cards **must** rely on real CSS `border` rules (not `box-shadow` alone) so Windows High Contrast / `forced-colors: active` preserves every boundary.

---

## 7. Pre-Release QA Checklist

Verify every item below before merging UI code or launching a marketing page:

- [ ] **Tokens Only:** Zero raw hex values, zero one-off spacing overrides, and zero off-scale font sizes exist in component stylesheets or markup.
- [ ] **Page Density Budget:** Page audit confirms `<= 45` links, `<= 20` buttons, `<= 6` cards, and `<= 2` `<nav>` landmarks.
- [ ] **Complete 7-State Coverage:** Every interactive component implements `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, and `error`.
- [ ] **Contrast Verified:** Automated audit reports `0` contrast failures (`>= 4.5:1` text, `>= 3.0:1` UI borders/focus rings; accent fills strictly pair with `semantic.text.onAccent`).
- [ ] **Keyboard and Focus Walk:** Complete page flow (skip link, mobile drawer, 3D viewer, modals, forms) passes keyboard-only operation with unobstructed `:focus-visible` outlines.
- [ ] **Touch and Target Sizing:** Primary touch controls measure `>= semantic.size.targetTouch` (`44×44px`) and all non-prose controls meet `>= semantic.size.targetMin` (`24×24px`).
- [ ] **Responsive and Overflow:** Zero horizontal overflow at `320px`, `640px`, `1024px`, `1440px`, and `200%` text zoom; long labels wrap cleanly.
- [ ] **Reduced Motion and Fallbacks:** `prefers-reduced-motion: reduce` sets transition durations to `0ms` and pauses auto-animated 3D media; error and empty states render accessible recovery UI.
- [ ] **Content and Labeling:** Zero ambiguous action labels (`"Click here"`, `"Learn more"`, `"Submit"`); every icon-only button carries an explicit `aria-label`.
