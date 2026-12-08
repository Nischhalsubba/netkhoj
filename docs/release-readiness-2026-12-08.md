# Offline release readiness checkpoint — December 8, 2026

Decision: PREVIEW ONLY. Neither public release nor live changes authorized. No external outreach, DNS, paid resources, production credentials, migration or deployment.

## Verified baseline
Main merge of PR #23 at 6ce86bdb6a35e32ff50d28840bacfc49431538d7: workflow 47979730690 success. Main documentation follow-up 8a9527f389c07ba794f9ee45dc404a58b74c9c12: workflow 47979807249 success. Both checks and PostgreSQL jobs passed. New PR #24 must pass independently. Local git remote resolution failed; GitHub CI is the full-suite verification path.

## Offline security/SEO/runtime review
- Read server/worker.mjs, server/catalog.mjs, wrangler.jsonc, _headers, scripts/build.cjs, CI workflow and existing migration/runtime docs. Worker checks exact restricted database role, Neon hostname and TLS mode; missing/invalid config yields unavailable catalog. Admin/customer authentication separated; catalog query requires approved, published, verified, date-effective revisions. No live credentials used.
- Wrangler binds static dist assets and sends /api/* and /admin* through Worker. Keep static preview isolated; it is NOT authenticated hosting. Verify actual Cloudflare path canonicalization, encoded routes, Access policies and served headers before exposure. No hosted test here.
- Build allowlist produces 51 public files and excludes repository data/admin documentation, database SQL, monitor outputs, code-server files and secrets. Existing CI verifies deterministic builds. New rights/roster docs remain outside dist. Current robots metadata and X-Robots-Tag prohibit indexing; do not add public sitemap/canonicals or remove noindex before approved domain, verified data and release. Existing browser acceptance checks noindex on all 31 route templates.
- Existing migrations 003–006 tested only against disposable PostgreSQL in CI. Preserve archived seed and runtime separation. Owner must separately approve live migrations and runtime secret configuration; never paste connection strings into git.
- Source monitoring: permission review and exact raw response fingerprint required, all 24 sources remain disabled, no approved baselines. Candidate URLs and terms do not prove permission.
- Coverage: area-level leads only; existing addressEvidence validator checks shape/freshness, not authenticity. An authoritative integration requires approved provider API/contract, explicit opt-in before transmitting address, no precise address in analytics/logs, minimum fields, bounded retention, server-side authenticated response, TTL and denial/timeout fallbacks. No fake integration, no address collected.
- Branding: 24 unsent requests and 24 rights rows; neutral marks only. Approval requires asset version, scope, rights evidence and expiry/withdrawal terms. Do not commit private replies.

## Visual and manual accessibility acceptance procedure
Known Figma browse desktop/tablet/mobile nodes 89:17153 / 89:17912 / 89:18869; previous static renders inspected in preceding session. Actual Figma presentation player unavailable via connector; not a completed playback. New browser regression covers singular one-month duration in comparison; fix includes shortlist and accessible button names. Existing browser fixture tests include keyboard activation and axe; not screen-reader certification. No new manual assistive technology run in this session.
1. On desktop and mobile open approved prototype in presentation player, not canvas. Select o001/o003/o027, change filters and duration, preserve shortlist; test reset, empty, comparison scroll/highlight/remove/return. Record actual node/action and capture playback screenshots.
2. Run real keyboard-only flow on Chromium and Firefox, at 200% zoom and 320px equivalent width. Check focus order, focus indication, no obscured focused control, Enter/Space activation, sticky tray and horizontal comparison region.
3. With NVDA/Firefox on Windows and VoiceOver/Safari on Apple hardware, record spoken names, roles, values, headings, table row/column headers, dynamic result count, selection count, errors, account privacy and focus recovery. Do not claim a pass until a tester records actual output. No production accounts needed for fixture tests.
4. Review original 96 full-resolution PNGs (not corrupted log JPEG), match desktop/tablet/mobile Figma target frames, verify footer and scrolling and first-row visibility. Native controls and neutral marks intentionally differ. Record evidence and owner acceptance.

## Release gate
Blocked pending active ISP reconciliation, verified live data, provider permissions/coverage, manual QA, live approval and hosted authentication/security/performance. No fabricated verification or acceptance. New PR is evidence and UI polish only, not production release.
