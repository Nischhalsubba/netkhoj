# NetKhoj visual redesign — v0.15

Design direction: consumer broadband comparison, editorial utility, not promotional ranking. Preserve existing green brand, archived/verified distinction and all functional IDs; no new dependencies, remote fonts, deployment, data or database changes.

## Audit
Existing desktop design (Figma discovery screenshot inspected) uses a flat header with ten equally weighted links, a wide undifferentiated hero, horizontal filters and uniformly styled cards. The code has two competing base stylesheets and pushes actual comparison results down. Primary change: reorganize discovery into compact hero with research overview, visible archive caveat, filter rail plus comparison results. Utility links move into a native details menu; comparison, calculator, saved, directory and coverage stay directly reachable. On smaller widths the filter rail stacks and results are single-column. Cards group speed, total term payment, monthly equivalent, evidence and action; no fake recommendation or ranking. Price basis and eligibility remain explicit.

## Foundations
Ink #172b29, muted #4d625e, accent #006747, canvas #f5f7f4, border #d7dfda, surface white, warning #52380a on #fff5df; focus #805200. Local Aptos/Segoe UI/system font fallback avoids network font requests. Tabular numeric figures, restrained typography, 4px spacing base, 8/12/14px radii. No external artwork, animation library or paid asset. Native controls, keyboard focus, reduced motion, no hidden data.

## Verification
Preserve comparison/filter/share/saved/calculator/coverage/diagnostics functionality; run existing cross-browser, authenticated and axe regression suite. Additional layout assertions cover desktop rail, mobile stacked flow, visible source/price basis and utility navigation. Figma source remains separately tracked until visual alignment and actual playback are verified.

Mobile refinement: provider search remains visible; advanced filters are a native disclosure, collapsed on small screens and open on larger widths. Browser tests now assert opening, closing and responsive restoration in all three engines. CI emits two synthetic public-catalog viewport screenshots for visual review, with no identity or private data.

Catalog status is placed outside the advanced-filter disclosure so verified-catalog failures remain visible on small screens. Compact mobile hero and research summary prioritize discovery; the duplicate hero link is hidden on narrow screens while primary navigation remains accessible. Responsive tests wait on actual media-query state, not fixed delays. Browser screenshots are emitted in bounded chunks for review. Figma: 33 responsive frames plus seven example states, 319 stored navigation actions, six starting points; structural bounds checked, not full playback.
