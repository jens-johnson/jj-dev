# Direction: Field notes, built things

Working proposal, 10 December 2026. Design intent, not an implementation or approved design.

Make the site feel like Jens’s own drawing sheets: an editorial index of things he has built, observed and written, framed by a title block, instrument labels, and a surveying reticle. The reticle is a graphic motif, not a geographic or measured claim. Let the content do the work. Use generous paper-like fields, deliberate rules, an asymmetric but predictable grid, and precise annotations. Introduce visual texture through actual project imagery and diagrams rather than decorative gradients. Navigation should remain ordinary and direct; the Lab's topology is a useful technical drawing, not a background motif.

## Current patterns and response

- The home hero layers several radial glows behind an oversized name (`app/components/widgets/home/hero-parallax/index.vue`). Replace the glow and reveal with an assertive drawing-sheet introduction, a stack diagram with leader annotation and grid ticks, plus a useful index. [Current hero](current/home-hero.png).
- The horizontal journey uses enormous faint background numerals, numbered uppercase labels and repeated display headings (`app/components/widgets/home/horizontal-journey/index.vue`). Use distinct editorial layouts for projects, writing and lab instead of repeating a single stage treatment. Keep navigation vertical and predictable at all widths. [Current journey](current/home-journey.png).
- “Notes on craft and code” and “Always open to interesting projects, collaborations, or just a good conversation about craft” are broad portfolio language (same component). Prefer actual titles and excerpts from the writing, with concise factual navigation labels. The same [current journey capture](current/home-journey.png) shows its broad introductory copy.
- Existing themes already offer day, sunset and night (`app/assets/css/main.css`). Retain all three as coherent palettes, preserving semantic contrast rather than simply darkening surfaces.

These are design judgments grounded in source and live-site captures, not user research. The captures show production on 10 December 2026; the source is staging at `76e6ca2`.

## Design principles

- **Editorial first:** one strong page title, readable line lengths, and content-specific compositions. Use the existing writing voice rather than rewriting it into marketing copy.
- **Technical with purpose:** use rules, indexes and diagrams when they explain structure or data. Status requires a word as well as color; never add private infrastructure details.
- **Earthy without a filter:** warm mineral paper, dark ink, and restrained botanical accents. Sunset and night should have their own surface hierarchy.
- **Responsive by design:** collapse columns into a single reading order; keep controls comfortably sized and preserve the same information and actions on mobile.
- **Accessible by default:** visible keyboard focus, semantic controls, adequate contrast, reduced motion, and explicit loading, empty and error states. Validate actual color pairs and behavior before implementation.

## Taste questions for Jens

1. Should the homepage lead with projects or writing? **Recommendation:** projects, with a prominent writing entry immediately after; the portfolio remains the primary orientation.
2. Should the technical drawing language extend across the site? **Recommendation:** sparingly; reserve richer diagrams for Lab and project explanations.
3. Should all three themes have equal prominence? **Recommendation:** yes, through a visible, labeled switcher with a persistent selection.

## Sources and outstanding work

Reviewed `app/assets/css/main.css`, `app/components/widgets/home/hero-parallax/index.vue`, `app/components/widgets/home/horizontal-journey/index.vue`, `content/projects/jj-dev.md`, `content/blog/2026-building-jj-dev.md`, `content/substrate/`, `content/services/`, and `server/api/services/jenscraft/metrics.get.ts`. The public topology and services were checked on the live site. The [kit](kit/index.html) contains theme tokens, component examples, applicable interaction states and calculated color-pair ratios. [Mockups](mockups/) are static design intent, with no live metrics or working site navigation. The resume source includes placeholder employers, so the mockup omits them. The schematic uses public topology names and connections; the planned firewall is dashed. Services are presented separately, and metrics are unconnected fields from the public API. It is a design intent, not a live dashboard. Project detail and resume are proposed experiences, not claims that those pages exist today.
