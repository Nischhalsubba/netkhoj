# NetKhoj design system v0.2

## Foundations
Semantic CSS tokens in design.css. Ink #142e29; muted #4d645c; action #006747; canvas #f4f6f0; surface #ffffff; border #d5ded5; focus #805200. System sans-serif, tabular numbers, 4px spacing base, 12px panel radius. No external fonts or asset dependencies.

## Responsive layout
320–650px: single-column plan grid; two-column filter controls except very narrow displays. 651–1023px: two-column plans. 1024px+: three-column plans. Content max width 1280px. Compare/directory tables horizontally scroll within named regions.

## Components and states
Header navigation and keyboard skip link; archive notice; filter inputs and reset; result count and empty state; plan card (default, selected, disabled-at-limit); comparison tray; comparison table; ownership calculator; directory. Selected state uses outline and text/aria-pressed, not just color. Native focus, 44px controls where feasible, reduced-motion media query. Unknown costs remain unavailable and coverage remains a lead.

## QA
Local Chromium tested at four widths; keyboard focus paths improved but full WCAG conformance and assistive technology testing remain outstanding. Figma master and production design tokens are not yet created.
