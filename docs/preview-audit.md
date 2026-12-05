# Preview security and feature audit

Code: archived comparison, exact renewal lookup, connection-cost estimator, directory, coverage leads and official enquiry links, saved snapshots, bounded diagnostics, account/review/alert APIs, moderation, draft extraction and explicit baseline review, Cloudflare preview archive. All archive prices remain historical. Seven candidate adapter formats.

Security: server-only runtime roles, SQL parameters, signed audiences, same-origin mutation checks, no archived publication, noindex, source approval and fingerprint checks. Existing disposable PostgreSQL tests cover RLS, moderation and alert isolation; hosted Access and Worker/Neon not verified. Diagnostics disabled until abuse controls. Static-only preview does not enforce Worker admin routing: use Worker for real account/admin operations. Serve only dist, never repository root. No live migration or deployment.

Accessibility: axe WCAG A/AA on eight route templates, plus smoke tests in three engines. CI must pass; this cannot certify screen reader usability or authenticated states. Manual checks still required.

SEO: honest WebSite microdata and Open Graph metadata, no invented Offer, Product, Rating schema or canonical domain. noindex stays enabled. Production indexing requires approved domain and verified data.

Open gates: live pricing and complete active licence reconciliation, provider-authorized address lookup, remaining adapters and source terms, hosted security/rate limits, privacy retention, live migrations, Figma complete interaction coverage/player playback and independent acceptance. Preview is not production-ready.

## v0.13 targeted regressions
Add mixed-audience signed JWT rejection for both admin and customer endpoints and deny explicit cross-site moderation mutations before database invocation. Fixture tests use local signing keys, not the production identity service. Six offline extractors; no new verified data. Passed CI 47358016321.

## Authenticated account fixture
Loopback Chromium uses the real account handler, with simulated identity and a narrowly scoped storage-query fixture. The test exercises skip-link keyboard navigation, axe, 390px bounds, consent, review submission, and 403 session expiry. The first run caught stale private UI state; the denial handler now clears the cloud snapshot, notifications and unsent review form, hides the workspace, and provides retry. Passed CI 47359084059 and post-merge 47466066534. Live identity, manual assistive technology and hosted QA are still required.

## Administrator session boundary (v0.14)
Shared request handler invalidates both review queues and unsent form data after any 401/403, discards old response generations and exposes a retry action. Admin writes reject explicit cross-site metadata. Browser fixture reproduces moderation access loss and retries with simulated identity. Exact-head green CI required before merge; not hosted identity validation.
