# NetKhoj

Independent internet service provider comparison platform for Nepal. v0.19 provider-first preview candidate, not a released or live price service.

## Run locally
Install locked dependencies with `npm ci --ignore-scripts`, run `npm run build`, then serve `dist/` (for example, `python -m http.server 8000 --directory dist`). The built application includes locally bundled official Carbon Web Components and IBM Plex Sans.

## Design system
The application uses official IBM Carbon Web Components, White and Gray 100 themes, IBM Plex Sans, Carbon spacing and NetKhoj-owned teal identity accents. Provider colors remain separate from semantic interaction colors. See [brand and component audit](docs/carbon-brand-audit-2026-12-09.md). See [Carbon migration inventory](docs/carbon-migration-2026-12-08.md). The prior Material guide is historical only.

## Features
Default one lowest monthly matching offer per priced ISP; view other matching plans, switch the displayed plan without changing comparison selections, or use All packages. Location search is district-only: include districts with at least one documented area-service lead, not necessarily a priced offer. Nepal Telecom FTTH presence supports all 77 districts. Underlying geographic data remains for evidence mapping and legacy links; no province or local-level picker is exposed. Documented area and branch leads remain distinct from exact-address availability. Branch leads are opt-in, never address confirmation. Unpriced providers retain NA. See [regional evidence](docs/regional-evidence-2026-12-08.md).

Search/filter mixed research, archived, published reference or verified offers by provider, speed, contract term, budget, eligibility and price basis; group by provider, speed or price basis/band; select multiple durations and compare any documented package; account-compatible saved snapshots remain limited to four offers; ownership calculator; ISP directory and source links. As of 9 December 2026: 45 supported provider profiles, 100 archived offers and 224 expected published reference observations (324 expected combined observations). New older provider observations carry a historical reference warning. 45 of 104 reconciled licence entries explicitly linked to profiles. New regional observations remain reference-only; counts are derived from the existing catalog plus 23 nonduplicate new references and have not been verified by a fresh build. The separate public ISP directory includes 103 NTA Internet with Email legal-name listings and one Rural ISP listing; inclusion is not proof of current licence validity, serviceability or current price. The original archive retains 24 providers and 100 offers.

## Data and safety
Archive snapshot 2026-12-03; original verification dates unknown. Newer published reference observations remain separate, with source and tax/fee limitations. No posted price is promoted to verified checkout status. Unknown prices are not zero. Coverage leads are not address verification. Dated national fixed-broadband subscription and market-share sorting is based on the September 2026 NTA snapshot; not a live or quality ranking. See [metric evidence](docs/isp-metric-sorting-2026-12-09.md). No guaranteed checkout totals. Noindex until public data verified. Initial schema/seed applied to the dedicated Neon Free preview database; archived seed and RLS verified. Later migrations 003–006 remain unapplied. Do not commit credentials or private source links.

## Development
Read [memory.md](memory.md) and [AGENTS.md](AGENTS.md) first, then update memory.md in every code/config/data change. [Implementation roadmap](docs/implementation-plan.md). Current stack: browser HTML/CSS/JavaScript with locally bundled official Carbon Web Components and IBM Plex Sans, plus Cloudflare Worker API modules. Production proposal: dedicated Neon PostgreSQL and Next.js/TypeScript, with owner-managed Cloudflare hosting. No paid resources provisioned.

## Preview build
Run `npm test` and `npm run build` (Node 22+; install locked dependencies with npm ci). The build generates the public asset allowlist and 44 expected ISP directory/profile pages, plus district directory and generated district pages and insights. Serve dist/ for a preview. The retained vercel.json is legacy and not used on Cloudflare. See Cloudflare Pages or Workers Static Assets documentation; the build now includes _headers and verify the served security headers. No commercial release until hosting terms, verified prices and hosted QA are satisfied.

## Database
[Neon Free setup and security checklist](docs/neon-setup.md). The dedicated Neon database contains 24 providers, 50 distinct plans and 100 archived offers. All remain unpublished. The current static preview defaults to mixed research evidence; the original database seed remains archival and unpublished; read-only Worker API is implemented; runtime login/secret and hosted integration are pending. Hosting will be handled manually by the owner on Cloudflare. No database secrets are needed for the current static build.

See [v0.3 code handover](docs/code-handover.md) for the Worker and owner review CLI.

Admin console code: [v0.4 admin handover](docs/admin-handover.md). Runtime configuration and live migrations remain owner-managed.

## Source observation and provider discovery
See [monitoring and discovery](docs/monitoring-discovery.md). All sources are disabled until approved; use manual monitoring only. Provider pages and coverage leads are historical, not live verification.

## Saved comparisons
[Local saved comparisons and price tracking](docs/saved-comparisons.md). Local snapshots plus optional account synchronization and in-app notifications when configured.

## Connection diagnostics
[Opt-in bounded connection test](docs/connection-test.md), disabled by default. No hosted speed claims.

## Accounts and reviews
[Customer account and moderation handover](docs/accounts-reviews.md). Separate customer identity configuration and migration 005 required; no external setup performed.

## In-app price notifications
[Opt-in notification handover](docs/price-alerts.md). Automatic publication events; manual private inbox refresh, no email/push delivery.

## Offline candidate extraction
[Source-specific extraction workflow](docs/source-extraction.md). Twenty-one candidate-only snapshot formats (five based on indexed excerpts; full source validation pending); candidate-only output, never automatic publication.

## Release preparation
[Source audit](docs/source-audit-2026-12-04.md) · [Cloudflare preview checklist](docs/cloudflare-release.md). No verified price publication or production-readiness claim. [December 8 provider evidence](docs/provider-evidence-2026-12-08.md) · [Licence-name reconciliation](docs/licence-reconciliation.json) · [Logo rights register](docs/logo-rights-register.json) · [Unsent permission drafts](docs/logo-permission-drafts.md) · [Offline release readiness](docs/release-readiness-2026-12-08.md).

## Preview verification
See [release security audit](docs/preview-audit.md) and [source recheck](docs/source-recheck-2026-12-04.md). Successful CI creates a downloadable preview archive; hosted parity requires independent verification.

## v0.17 acceptance
See [preview acceptance checklist](docs/v017-acceptance.md). The branch version is a candidate; owner approval, actual assistive-technology testing, branding clearance and hosted readiness remain separate gates.

District visibility is based on documented positive area evidence, never price count. Districts without area evidence are hidden from the picker, not labelled unserved. See [district refresh](docs/district-refresh-2026-12-09.md); the earlier location visibility audit is historical.

Comparison highlighting supports differences, advertised speed, shown monthly/term payment, shown cost per Mbps, and loaded moderated review samples. Raw displayed costs are not verified total ownership costs. Filter dialog uses official Carbon form controls.

Provider cards use source-documented, approximate identity colors for reviewed providers; unreviewed providers use the standard Carbon surface. See [provider palette register](docs/provider-brand-colors.json). Comparison actions and evidence status colors remain consistent.

The nationwide audit includes all 104 reconciled licence listings and 77 districts (8,008 combinations in the generated JSON). See [source audit](docs/nationwide-roster-audit-2026-12-09.md) and [structured roster](research/nationwide-roster-audit-2026-12-09.json). The full matrix is generated by the preview build; only supported source-backed area/branch records are shown as such. Registry inclusion does not establish active household service.

## Roadmap additions — 2026-12-09
Generated national ISP insights, evidence-backed district landing pages, source-linked provider analytics/reference tables, build-generated completeness report, household plan finder and local favorites. Selected comparison CSV download and print-to-PDF via browser. New comparison upload/sharing-ratio/fee evidence rows and observation-date/freshness labels. World Fiber Net profile and four explicit area leads; conflicting monthly rates retained separately, no new comparable price claim. Existing noindex, source approval, account and review gates remain. See [roadmap execution ledger](docs/roadmap-execution-2026-12-09.md). No manual build or CI performed.

Additional roadmap preferences: customizable comparison fields/visible package columns, public Carbon dark theme, bilingual planner district labels/search, local anonymous coverage/outage report drafts (not sent), and /offline/ opt-in public research snapshot. Offline caching excludes accounts, admin and APIs; not a full offline app. Runtime behavior and installability unverified.

Regional follow-up: Ultranet and Sky Broadband profiles, six named district leads, 15 withheld observations. Public evidence review at /evidence-review.html and generated /research/review-inventory.json; no current price promotions or growth metrics inferred.

Community reporting preview: /community.html with prepared migration 007 and feature-flagged API, moderation and minimum-three-account aggregate logic. Not activated. Annual shown-payment projections and bilingual navigation controls added; full Nepali localization and actual deployment QA pending. See [community handover](docs/community-reporting-2026-12-09.md).

Historical NTA fixed broadband comparison added: Ashadh and Ashoj 2083 Table 2.5 text-extracted records, 20 matching providers, raw JSON and change ranking. No current Kartik or full month-by-month history. Twice-weekly source monitor job gated by explicit repository variable and exact-source approvals; neither activated here.

Brand refinement follow-up: shared NetKhoj identity, reference-backed ISP accents, official Content Switcher, compact responsive filtering, expanded bilingual labels and clear no-result recovery. Carbon MCP source audit documented; rendered verification remains pending.

Screenshot follow-up: selected plans use explicit added/remove button state without an extra card outline. Price details use a separate Carbon dialog. Desktop filters remain sticky with their own scrolling when needed. Nepal Telecom logo is withheld pending written consent.

Catalog interaction follow-up: desktop sticky filters use autoaligned long-list controls, price evidence closes on source change, and missing logo images retain initials. Runtime verification pending.

Secondary page refinement: provider profiles separate evidence, published price references, archived plans and provider information, with Carbon breadcrumb, summary tiles, section anchors and existing shortlist behavior. Shared responsive secondary-page spacing and bilingual section labels. Runtime verification pending.

Quality follow-up: after building locally, `node scripts/review-rendered.mjs` produces local screenshots and accessibility/reflow observations for all generated routes at 320/768/1440 in both themes; requires existing Playwright browser installation. Run manually only. This is a static-preview audit, not live API or accessibility certification. Bilingual labels expanded; offline snapshot version consistency and approved plain-text extraction candidate reporting improved. Unmapped research queue is available under `/research/unmapped-research-queue.json` after build.

DG Link added as source-backed Tanahu profile, six older term references and six withheld observations. Remaining unmapped queue: 58. Approved static HTML monitoring can use Python 3 standard-library parser to feed existing candidate adapters; output review-only, no dynamic page rendering or automatic publication. Local browser audit now covers both language preferences. No activation or verified runtime claim.

## Search readiness
The SEO build prepares route-specific metadata and deterministic social cards, evidence summaries and bilingual guides. Default indexing remains disabled. See [search launch and monitoring](docs/search-launch.md). Do not approve or submit unverified routes.
