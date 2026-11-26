---
name: design-system-beej-3d
description: Creates implementation-ready design-system guidance with tokens, component behavior, and accessibility standards. Use when creating or updating UI rules, component specifications, or design-system documentation.
---

<!-- TYPEUI_SH_MANAGED_START -->

# Beej 3D

## Mission
Deliver implementation-ready design-system guidance for Beej 3D that can be applied consistently across marketing site interfaces.

## Brand
- Product/brand: Beej 3D
- URL: <yet to decide>
- Audience: buyers, teams, and decision-makers
- Product surface: marketing site

## Style Foundations
- Visual style: structured, accessible, implementation-first
- Main font style: `font.family.primary=Onest`, `font.family.stack=Onest, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Noto Sans JP, Hiragino Sans, Hiragino Kaku Gothic ProN, Meiryo, sans-serif`, `font.size.base=17px`, `font.weight.base=400`, `font.lineHeight.base=27.2px`
- Typography scale: `font.size.xs=12px`, `font.size.sm=12.5px`, `font.size.md=13px`, `font.size.lg=13.33px`, `font.size.xl=14px`, `font.size.2xl=14.5px`, `font.size.3xl=15px`, `font.size.4xl=15.5px`
- Color palette: `color.text.primary=#ffffff`, `color.text.secondary=#b8b8b8`, `color.text.tertiary=#8a8a8a`, `color.text.inverse=#ffc107`, `color.surface.base=#000000`, `color.surface.raised=#111111`
- Spacing scale: `space.1=2px`, `space.2=5px`, `space.3=7px`, `space.4=8px`, `space.5=10px`, `space.6=11px`, `space.7=12px`, `space.8=14px`
- Radius/shadow/motion tokens: `radius.xs=3px`, `radius.sm=10px`, `radius.md=16px`, `radius.lg=50px` | `shadow.1=rgba(0, 0, 0, 0.35) 0px 8px 26px 0px` | `motion.duration.instant=150ms`, `motion.duration.fast=200ms`, `motion.duration.normal=250ms`, `motion.duration.slow=300ms`

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
concise, confident, implementation-focused

## Rules: Do
- Use semantic tokens, not raw hex values in component guidance.
- Every component must define required states: default, hover, focus-visible, active, disabled, loading, error.
- Responsive behavior and edge-case handling should be specified for every component family.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and tokens.
3. Define component anatomy, variants, and interactions.
4. Add accessibility acceptance criteria.
5. Add anti-patterns and migration notes.
6. End with QA checklist.

## Required Output Structure
- Context and goals
- Design tokens and foundations
- Component-level rules (anatomy, variants, states, responsive behavior)
- Accessibility requirements and testable acceptance criteria
- Content and tone standards with examples
- Anti-patterns and prohibited implementations
- QA checklist

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.

## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Prefer system consistency over local visual exceptions.

<!-- TYPEUI_SH_MANAGED_END -->

## Reference Specification

When implementing UI components, writing CSS tokens, or reviewing marketing pages for Beej 3D, consult the expanded design-system specification at [Design.md](../../../Design.md).
