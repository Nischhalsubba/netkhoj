# NetKhoj

Independent internet service provider comparison platform for Nepal. v0.19 provider-first preview candidate, not a released or live price service.

## Run locally
Install locked dependencies with `npm ci --ignore-scripts`, run `npm run build`, then serve `dist/` (for example, `python -m http.server 8000 --directory dist`). The built application includes locally bundled official Carbon Web Components and IBM Plex Sans.

## Design system
The application uses official IBM Carbon Web Components, White theme, IBM Plex Sans and Carbon spacing. See [Carbon migration inventory](docs/carbon-migration-2026-12-08.md). The prior Material guide is historical only.

## Features
Default one lowest monthly matching offer per priced ISP; view other matching plans, switch the displayed plan without changing comparison selections, or use All packages. Location search supports a curated province/district/city list; archived area records and official branch leads remain distinct. Branch leads are opt-in, never address confirmation. Unpriced providers retain NA. See [regional evidence](docs/regional-evidence-2026-12-08.md).

Search/filter archived offers by provider, speed, contract term, budget, eligibility and price basis; group by provider, speed or price basis/band; select multiple durations and compare any documented package; account-compatible saved snapshots remain limited to four offers; ownership calculator; ISP directory and source links. 24 providers, 100 archived offer records, 11 providers with documented pricing. The separate public ISP directory includes 103 NTA Internet with Email legal-name listings and one Rural ISP listing (24 linked catalog brands); no current licence, service area or retail price is inferred.

## Data and safety
Snapshot 2026-12-03; original verification dates unknown. Official links preserved but not independently refreshed. Unknown prices are not zero. Coverage leads are not address verification. No live rankings or guaranteed checkout totals. Noindex until public data verified. Initial schema/seed applied to the dedicated Neon Free preview database; archived seed and RLS verified. Later migrations 003–006 remain unapplied. Do not commit credentials or private source links.

## Development
Read [memory.md](memory.md) and [AGENTS.md](AGENTS.md) first, then update memory.md in every code/config/data change. [Implementation roadmap](docs/implementation-plan.md). Current stack: dependency-free browser MVP. Production proposal: dedicated Neon PostgreSQL and Next.js/TypeScript, with owner-managed Cloudflare hosting. No paid resources provisioned.

## Preview build
Run `npm test` and `npm run build` (Node 22+; install locked dependencies with npm ci). The build copies 26 allowlisted browser assets and generates 25 directory/profile pages in dist/. Serve dist/ for a preview. The retained vercel.json is legacy and not used on Cloudflare. See Cloudflare Pages or Workers Static Assets documentation; the build now includes _headers and verify the served security headers. No commercial release until hosting terms, verified prices and hosted QA are satisfied.

## Database
[Neon Free setup and security checklist](docs/neon-setup.md). The dedicated Neon database contains 24 providers, 50 distinct plans and 100 archived offers. All remain unpublished. The current static preview still uses archived data; read-only Worker API is implemented; runtime login/secret and hosted integration are pending. Hosting will be handled manually by the owner on Cloudflare. No database secrets are needed for the current static build.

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
[Source audit](docs/source-audit-2026-12-04.md) · [Cloudflare preview checklist](docs/cloudflare-release.md). No production deployment or fresh price publication. [December 8 provider evidence](docs/provider-evidence-2026-12-08.md) · [Licence-name reconciliation](docs/licence-reconciliation.json) · [Logo rights register](docs/logo-rights-register.json) · [Unsent permission drafts](docs/logo-permission-drafts.md) · [Offline release readiness](docs/release-readiness-2026-12-08.md).

## Preview verification
See [release security audit](docs/preview-audit.md) and [source recheck](docs/source-recheck-2026-12-04.md). CI creates a downloadable preview archive. No deployment performed.

## v0.17 acceptance
See [preview acceptance checklist](docs/v017-acceptance.md). The branch version is a candidate; owner approval, actual assistive-technology testing, branding clearance and hosted readiness remain separate gates.
