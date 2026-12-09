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

## Follow-up source audit and decisions
Post-PR #69 IBM Carbon MCP static scan of index, design, discovery, brand, insights, research, admin, saved, connection and account files: 90 findings (index 1, design 42, brand 17, research 0, discovery 12, admin 10, insights 1, saved 2, connection 3, account 2). Not all are defects; many are custom grid/container composition heuristics. Follow-up migrated legacy type values, removed stale grid-part overrides, preserved provider-color variable specificity, used a neutral light backing for logos, and added a recoverable empty state and mobile filter summary. Bilingual key labels added. Intentional brand colors and component-level grid compositions remain; no rendered contrast or runtime certification. Audit results represent the pre-follow-up state; no false zero-issue claim.

## User screenshot regression follow-up
Removed persistent comparison-selection outline from cards (keyboard focus untouched); comparison buttons continue to show aria-pressed and explicit added/remove state. Replaced the narrow in-card price accordion with a passive official Carbon modal, full-width price region and natural-height cards/metrics. Added sticky desktop filter rail with viewport-bound scrolling and tray clearance; mobile flow remains inline. Nepal Telecom remains neutral initials because of explicit written-consent restriction; verified official notice https://www.ntc.net.np/news-and-updates/important-notice-about-logo (2019-10-04). No unauthorized mark added. Rendered/browser verification not performed; check modal focus, scrolling, dropdown clipping, price line wrapping and contrast at all widths.

## Interaction resilience follow-up
Reviewed the PR #71 source against the Carbon MCP component audit and official Combo Box autoalign example. Main HTML/design/brand/discovery scan: 61 heuristic findings (1/30/18/12); component overrides and custom grid composition remain. Enabled autoalignment for long-list filters and open-menu overflow handling on the desktop sticky rail; retained bounded rail scrolling otherwise. Separated escaped HTML URLs from actual DOM hrefs, synchronized hidden loading skeleton busy state, closed stale dialogs on catalog mode changes, and added logo-load/failure initials fallback without altering the rights register. No browser or CI execution; menu positioning, image decoding and focus restoration need runtime verification.

## Secondary page and profile refinement
Pre-change IBM Carbon MCP source audit: 19 findings across 13 secondary files (12 discovery CSS, 3 admin CSS, 1 insights CSS, 2 account CSS, 1 connection CSS; eight HTML files zero). Layout heuristics are not rendered defects. Added official Carbon Breadcrumb, basic Tiles for evidence counts, existing Data Table for published references, existing Accordion for secondary information, real navigation links and single primary comparison tray action. Published references precede archived plans. Shared page rhythm and bilingual static heading labels. No rendered QA. MCP examples and guidance: https://carbondesignsystem.com/building-blocks/core/components/breadcrumb/specifications/ and https://carbondesignsystem.com/building-blocks/core/components/data-table/guidelines/.

## Quality gates follow-up
Current main static scan before follow-up: 63 findings (20 brand, 30 design, 1 HTML, 12 discovery). Heuristic layout warnings are not blindly removed by replacing intentional Web Components composition. Calculated NetKhoj accent contrast using WCAG relative luminance: #005d5d on #fff 7.71:1, on #f4f4f4 7.01:1; #3ddbd9 on #161616 10.63:1, on #262626 8.89:1. These are four color pairs only, not a whole-app audit. Added token-based focus, reflow, reduced motion and forced-color rules; added bilingual dynamic control translations without modifying provider data. Prepared scripts/review-rendered.mjs using existing Playwright and axe-core dependencies, enumerating all built HTML routes at 320/768/1440 in light/dark; local loopback only, screenshot/report output. No automated checks executed; local GitHub/npm access blocked and dependencies unavailable. Reference: https://carbondesignsystem.com/building-blocks/foundations/color/overview/#dark-themes .

## Further quality follow-up
Pre-change MCP main scan 64 findings (index 1, brand 21, design 30, discovery 12). Official notification accessibility guidance reviewed. Kept required hidden/loading semantics and intentional shell style rules rather than force React-only abstractions into Web Components. Improved color-scheme, touch target and bilingual wrapping; audit harness now covers 12 viewport/theme/language combinations per route. Runtime rendering not performed. Existing audit findings remain open for rendered review.


## Owner-approved minimal Carbon design follow-up
Code-only, subtle provider tint 8% light/10% dark, WCAG 2.2 AA target. Changed custom 839px breakpoint to Carbon lg 1056px; removed redundant 359px override because later card grid defines full-width price rows. IBM Carbon MCP brand.css: before 23 findings (2 errors, 8 warnings, 13 info); after 21 (0 errors, 8 warnings, 13 info). Remaining custom internal grid layouts and identity color exceptions need rendered review. Official components and semantic colors preserved. No Figma update. Browser checks require passing automatic build gate; no rendered acceptance claimed.


## Rendered triage
Automatic run 48260373290 captured home at desktop/tablet/mobile, package and comparison overlays. Tablet first provider top 1092.9px. Axe identified missing content-switcher tablist parent and insufficient price-detail/profile-link contrast. Added scoped Carbon link token, neutral backing and ARIA parent/panel semantics; compact md/sm filter rail uses existing official modal; corrected seven additional breakpoint errors. MCP post-change source scan: [{"path":"design.css","total":24,"severity":{"w":11,"i":13}},{"path":"brand.css","total":23,"severity":{"w":8,"i":15}},{"path":"index.html","total":2,"severity":{"e":1,"i":1}},{"path":"discovery.css","total":6,"severity":{"w":1,"i":5}},{"path":"admin.css","total":2,"severity":{"i":2}}]. Browser verification pending; no blanket WCAG assertion.
