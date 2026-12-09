# NetKhoj component and brand audit — 2026-12-09
Base 31cc4eb7c0db74d0490a52e50ccad28ff5248013. Source review, not rendered certification.
| Pattern | Component / decision |
|---|---|
| Navigation | Official UI Shell; original NetKhoj mark |
| District | Constrained searchable Combo box |
| Provider, speed, budget, term | Select, Number Input, Multi Select; stacked desktop rail, mobile modal |
| Two catalog views | Official Content Switcher; hidden state adapter |
| Sort, evidence | Select |
| Comparison selection | Tertiary toggle with aria-pressed; primary action in tray |
| Result | Basic Tile with semantic article and explicit actions |
| Provenance | Gray read-only tag, visible source label; no success claims |
| Evidence detail | Accordion |
| Package selection | Existing Carbon Modal and focus restoration |
| Comparison | Data Table, explicit text metric labels |
| Loading | Existing Loading and Skeleton, aria-busy |
| Paging | Pagination |
| Source caveats | Inline Notification, toggletip |
| Layout and navigation links | Native semantics when Carbon interaction unnecessary |
NetKhoj-owned teal (#005d5d light, #3ddbd9 dark) and original N mark. Official Carbon action/focus/status colors unchanged. Reference-derived ISP accents generated from existing register; not official brand specifications. No unreviewed accent invented. IBM Plex Sans and app-level productive type aliases, Carbon spacing. CSS layout for Web Components, no fake React API or new dependency.
Audit baseline: index 1, design.css 78, discovery.css 17 = 96; 22 further findings across eight static routes/five styles. Heuristic findings, not proven runtime errors. Full browser/build/CI not run per owner; source audit does not establish all-correct components or WCAG. Older tests for visible select/desktop modal may need updates.
Official guidance:
- https://carbondesignsystem.com/building-blocks/core/components/content-switcher/guidelines/#when-to-use
- https://carbondesignsystem.com/building-blocks/core/components/button/guidelines/#multiple-button-emphasis
- https://carbondesignsystem.com/building-blocks/core/components/dropdown/guidelines/#combo-box
- https://carbondesignsystem.com/building-blocks/core/components/tag/guidelines/#states
- https://carbondesignsystem.com/building-blocks/foundations/typography/overview/#productive-and-expressive-type-sets
- https://carbondesignsystem.com/building-blocks/foundations/spacing/overview/#spacing-scale
- https://carbondesignsystem.com/building-blocks/foundations/2x-grid/overview/#gutters
