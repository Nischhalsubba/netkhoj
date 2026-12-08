# NetKhoj v0.19 — IBM Carbon migration checkpoint (2026-12-08)

Baseline main: 63047c971aeb5e4d2d835cc44a23f1d2e0c54bbd. This is an implementation checkpoint, NOT a completed migration.

## Inventory and official component mapping

The existing UI is native HTML, generated HTML and JavaScript. Carbon MCP Web Components code search returned the following component families (Carbon v11 examples). Use actual registered custom elements from @carbon/web-components, not CSS facsimiles. Candidate package 2.67.0 is confirmed published on npm; select a compatible exact release and generate the lock with npm before production integration. No unverified dependencies or remote CDN scripts.

| Existing surface | Controls and patterns | Official target |
|---|---|---|
| index.html navigation / tools | header, links, details menu, skip link | UI shell (header, side nav), Link |
| Main discovery filters | query, region, provider, speed, budget, durationPicker, allDurations, branchLeads, budgetBasis, group, eligibility, basis, mode, share, reset | Search, ComboBox, Dropdown/Select, NumberInput, MultiSelect, Checkbox, Button, Accordion, TextInput |
| Mobile filter dialog | filterBack, filterDone, filterReset, dynamically generated choices | Modal, Button, appropriate selection components |
| Results | archive/live notice, count, view/sort, plan cards, expand/switch, comparison actions, unpriced roster, prev/next | Notification, Dropdown, Tile, Tag, Accordion, Button, DataTable, Pagination |
| Shortlist and compare | selection, clear/remove, highlight/reset, table, sticky actions | Tile, Button, Tag, DataTable, appropriate action bar composition |
| Ownership and connection fees | first/renew/years, feeTerm, four money fields, feesConfirmed, results | NumberInput, Select, Checkbox, Tile, Notification |
| Saved comparisons | savedName, save/check, generated saved rows and actions | TextInput, Button, Tile, Notification |
| Provider directory and 24 generated profiles (scripts/discovery.mjs) | header/nav, provider rows, offer disclosure, evidence and selection links | UI shell, Tile/DataTable, Accordion, Button, Link, Tag |
| coverage.html / coverage.js | area search, provider links, branch leads | Search, Tile, Link, Notification |
| connection.html / connection-ui.js | consent, start/stop, results and progress | Checkbox, Button, Loading, Notification, Tile |
| account.html / account-ui.js | session status, retry, refresh, upload/download, alerts, review provider/rating/comment/confirmation, deletion | Notification, Button, Select, Textarea, Checkbox, Modal |
| reviews.html / reviews-ui.js | provider, load, review list, account link | Select, Button, Tile, Link |
| admin.html / admin.js / moderation-ui.js | retry/refresh, offer and moderation tables, pagination, price/evidence fields, checklist, confirmations, validation and decisions | Notification, Button, DataTable, Pagination, TextInput, NumberInput, Select, Textarea, Checkbox, Modal |
| Shared generated controls | app.js, discovery.js, saved-ui.js, account-ui.js, moderation-ui.js | Same component families; migrate renderers and event contracts, not merely static markup |

## Official MCP examples and sources

- Search: `cds-search`, label-text, placeholder, value, cds-search-input.
- Location: `cds-combo-box` and `cds-combo-box-item`, title-text, label, typeahead, value. Confirm exact selection event and clear behavior from installed version before binding. Do not enable arbitrary values.
- Dropdown: `cds-dropdown` / `cds-dropdown-item`; MultiSelect: `cds-multi-select` / `cds-multi-select-item`.
- Checkbox: `cds-checkbox`, cds-checkbox-changed; `cds-checkbox-group`.
- Tile: `cds-tile`; Accordion: `cds-accordion` / `cds-accordion-item`, cds-accordion-item-toggled.
- Modal: `cds-modal`, header, heading, body, footer, close button; verify focus return and Escape.
- Table: `cds-table`, head, header row/cell, body, row and cell; retain horizontal scroll and semantic associations.
- Select: `cds-select`; textarea: `cds-textarea`; pagination: `cds-pagination` with page, page-size and total-items.
- Additional retrieved families: Button, NumberInput, Tag, TextInput, Notification, UI Shell, Link, Loading, Toggle. Verify specific variants and events when implemented.
- Source: https://github.com/carbon-design-system/carbon ; https://www.npmjs.com/package/@carbon/web-components ; https://carbondesignsystem.com/

## Baseline Carbon MCP audit

9 files processed, 0 failed, 963 automated flags (not manually confirmed defects): design.css 936 (758 tokens, 141 layout, 32 advanced, 5 accessibility); app.js 12; index.html 2; other six files 13 collectively. Scope: index, account, admin, coverage, connection, reviews, app.js, design.css and scripts/discovery.mjs. Audit remaining styles and dynamic JS after migration, review native HTML false positives. CSS custom colors and type sizes are major sources. No current claim of full Carbon conformance.

## Implementation and verification gates

1. Install and lock official packages in a network-capable environment; bundle locally, preserve CSP/self-only runtime and deterministic output. Update asset allowlist, MIME handling and CI artifact checks without weakening them.
2. Use Carbon White/G10 themes, IBM Plex, semantic spacing, grid and typography; remove superseded Material rules. Keep functional domain state independent of presentation; update native input and delegated event assumptions for shadow DOM custom elements. Preserve selection across filters, URLs, pagination and provider routes.
3. Start with Search and ComboBox. Browser acceptance gate requires actual registered elements, labels, keyboard selection and same location-filter result as legacy control; preserve archive status and comparison state. Migrate remaining components and secondary routes incrementally; expand tests as each surface moves.
4. Use existing Figma master and official library instances, not imitations. Figma library lookup found Material 3 and Simple Design System among subscribed libraries, but no Carbon library among returned subscribed/available libraries. Official Carbon library access is blocked; do not fabricate instance keys. Preserve existing frames.
5. Run core/API suite, build, browser suite across Chromium/Firefox/WebKit, axe, responsive screenshots, exact-head CI and memory guard. Re-audit with Carbon MCP, review exceptions. No merge until complete and passing; verify Cloudflare deployment only after merge.
6. Preserve 24 providers, 100 archived offers, 13 owner-authorized logo references, data provenance, all 13 unpriced providers and existing database/API/security semantics. No paid resources, remote runtime hotlinks, live database migrations or changes to archive data.

## Actual progress

Source inspection, official Web Component example retrieval, baseline Carbon audit, isolated branch and initial browser acceptance gate. Local GitHub/npm DNS inaccessible; no npm install or lock regeneration executed. No Figma modification, production component migration, passing new tests, merge or deploy yet.

## Phase 3 implementation checkpoint

Merged baseline: PR #32 (Search, ComboBox, Tile, Tag, white tokens). PR #33 adds 11 homepage Selects, seven NumberInputs, Checkbox, TextInput, DataTable, Modal, Carbon Button (36 static non-submit actions plus generated actions), advanced/evidence Accordion, coverage ComboBox/Tile, diagnostic consent Checkbox, review Select, locally pinned IBM Plex Sans and generated spacing. Native secure account/admin forms, UI shell, remaining package expansion, MultiSelect, notification/loading, pagination, tooltip, responsive grid and remaining legacy CSS are not complete. Carbon MCP audit at de266538: 12 files, 931 automated flags, 916 in design.css. Browser/axe/visual review and exact-head CI must be green before merge; no Figma modifications or production deployment yet. Existing data and logo assets are not modified by these commits.

## Shared-shell overhaul

Replaced legacy main/discovery CSS with a single token-based composition and secondary route layout. Official UI Shell with SideNav, Grid/Column filters, MultiSelect, Pagination, package Accordion, SkeletonText, existing Search/ComboBox/Tile/Tag/Select/NumberInput/Checkbox/TextInput/DataTable/Modal/Button/Notification/Loading remain bundled locally. Shared shell applied at build to directory, all 24 profiles and static secondary routes. Secure native form controls and tooltip/toggletip/icon-button migration still outstanding. Source implementation is not proof of rendered completeness. Owner directs CI and audit warnings to be nonblocking; no CI is disabled, and live verification remains required.

- Secondary forms checkpoint: official supported form components and primary submit buttons, explicit form adapter (Carbon v2 FormMixin does not support full native association), native local datetime and hidden fields retained. Shared styling replaces old account/admin/connection/saved CSS. Official close IconButton and monthly-equivalent definition tooltip. Toggletip and authenticated visual/functional checks still outstanding.

- Added official G100 header theme and Toggletip, independent responsive visual-capture script (CI artifact and log evidence). Remaining native datetime controls use Carbon tokens; server-side authorization and validation unchanged. Browser screenshot and live deployment verification remain necessary.

- Rendered QA: nine screenshots inspected from main be58ab96, no horizontal overflow, opaque location menu; corrected stacked grid/tooltip line wrapping, empty tray, mobile provider action and coverage surface boundaries. Independent authenticated fixture and read-only live build hash comparison added. New results pending; no real authenticated actions performed.

- Final refinement checkpoint: reviewed 11 prior screenshot captures, confirmed isolated account/admin scenario results, recorded live HTML/CSS mismatches. Compact responsive discovery, shorter MultiSelect label, conditional reset, clearer compare action, distinct alternatives, actual Carbon admin DataTables, calculator summary composition. Added expanded/comparison/calculator captures and public read-only access/asset checks. Final live and rendered evidence pending.

- Replaced inline matching-plan expansion with official Carbon Modal, compact offer rows and persistent compare/switch actions. Added visible region evidence counts/branch toggle and separate unconfirmed provider list, with catalog counts clearly not local availability. Spacing cadence updated. Existing nationwide directory incomplete (24 supported, 11 priced/13 unpriced). Full regulator roster and area reconciliation remains a separate research workstream; no claim of completed national coverage. New rendered verification pending.
