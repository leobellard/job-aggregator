# Accessibility Audit

**Standard targeted:** WCAG 2.1 Level AA  
**Tool:** Lighthouse 13.0.2 (axe-core 4.11.0)  
**Date:** 2026-05-24  
**Environment:** localhost:3000 — Chrome 148, desktop

---

## Scores summary

| Flow | URL | Lighthouse Accessibility |
|------|-----|:------------------------:|
| Registration | `/register` | 79 / 100 |
| Offer search | `/jobs` | 78 / 100 |
| Offer detail | `/jobs/:id` | 95 / 100 |

---

## Registration (`/register`) — score 79

![Lighthouse report — Registration](./screenshots/lighthouse-register.png)

| Issue | WCAG criterion | Severity |
|-------|---------------|----------|
| Buttons without accessible name (`aria-label` or visible text missing) | 4.1.2 Name, Role, Value | Critical |
| Insufficient color contrast on text elements | 1.4.3 Contrast (Minimum) | Serious |
| Links distinguished by color only | 1.4.1 Use of Color | Moderate |
| Touch targets too small or too close together | 2.5.5 Target Size | Moderate |
| No `<main>` landmark wrapping page content | 1.3.6 Identify Purpose | Minor |

**Remediation:**
- Add `aria-label` or visible text to all icon buttons (e.g. password-toggle, close).
- Ensure text/background contrast ratio ≥ 4.5:1 (normal text) or 3:1 (large text).
- Add `text-decoration: underline` to links, or use a non-color indicator.
- Increase touch targets to a minimum 44×44 CSS px with adequate spacing.
- Wrap page body in `<main>`.

---

## Offer search (`/jobs`) — score 78

![Lighthouse report — Offer search](./screenshots/lighthouse-jobs.png)

| Issue | WCAG criterion | Severity |
|-------|---------------|----------|
| Form inputs without associated `<label>` | 1.3.1 Info & Relationships / 4.1.2 | Critical |
| `<select>` elements without associated label | 1.3.1 / 4.1.2 | Critical |
| Insufficient color contrast on text elements | 1.4.3 Contrast (Minimum) | Serious |
| Touch targets too small or too close together | 2.5.5 Target Size | Moderate |
| No `<main>` landmark | 1.3.6 Identify Purpose | Minor |

**Remediation:**
- Associate every `<input>` and `<select>` with a visible `<label for="...">` or `aria-label`.
- Fix contrast ratios to meet the 4.5:1 threshold.
- Increase touch-target sizes on filter controls.
- Wrap page body in `<main>`.

---

## Offer detail (`/jobs/:id`) — score 95

![Lighthouse report — Offer detail](./screenshots/lighthouse-jobs-detail.png)

| Issue | WCAG criterion | Severity |
|-------|---------------|----------|
| Insufficient color contrast on some text elements | 1.4.3 Contrast (Minimum) | Serious |

**Remediation:**
- Review secondary text colors (e.g. metadata, tags) and raise contrast ratio to ≥ 4.5:1.

---

## Overall assessment

The offer-detail flow comes closest to full Level AA compliance (score 95, single issue class). Registration and offer-search both fail on labeling and contrast — two of the most impactful WCAG 2.1 AA criteria. Addressing the contrast and labeling issues across all three flows is required to reach Level AA conformance.

Recurring issues across flows:

1. **Color contrast** (1.4.3) — present on all three pages; likely a global theme/design-token problem.
2. **Missing landmarks** (1.3.6) — present on registration and search; a one-line fix per page.
3. **Unlabeled controls** (4.1.2) — present on registration and search; fix with `aria-label` or explicit `<label>`.
