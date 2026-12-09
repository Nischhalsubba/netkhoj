# Owner-managed Cloudflare preview release checklist

This is a code handover, not a production deployment. Keep the static/Worker architecture.

- Node 22: npm ci --ignore-scripts; npm test; npm run build; npx playwright install chromium firefox webkit; npm run test:browser. Verify CI for exact commit. Serve only dist/ for static preview. For full-stack preview use the existing wrangler.jsonc Worker entry plus assets. Do not serve repository root.
- All pages retain noindex; no sitemap claiming indexed URLs or fabricated Product/Offer/Review schema. Canonical domain and release evidence must be confirmed before enabling indexability.
- Apply migrations 003–006 separately only with live-database approval. Use dedicated read/admin/account roles; never expose credentials. Configure separate Access policies and audiences and rate limits on diagnostics and authenticated endpoints. Keep diagnostics disabled until abuse protection.
- Require verified current price, exact fee/tax basis, eligible customer, expiry and source; missing address evidence means unknown. Archive remains historical. No provider source polling enabled.
- Verify actual Worker-to-Neon connection, access denial, privacy/deletion, cache and security headers, credential isolation and account moderation. Run hosted smoke and accessibility checks before launch. No production-readiness claim based only on fixture tests.
- Registry-resolved lockfile committed; npm ci and deterministic public asset rebuild checks. CI creates a downloadable source + dist preview archive with checksum. No deployment included.

## Owner acceptance sequence (v0.16)

1. Use the exact passing PR artifact and verify its checksum locally; run the locked build and tests before any deployment. Review mobile, tablet and desktop results and keyboard navigation. Keep preview private/noindex; visual acceptance is a separate gate.
2. Owner checks Cloudflare plan limits, confirms the intended Worker and domain and applies the configuration in wrangler.jsonc only after approving a preview. Do not change DNS or production routes during review.
3. Follow the ordered migration and runtime checklist in neon-setup.md. Keep all three database credentials server-side and separate admin/customer Access audiences.
4. Verify deny-by-default anonymous admin/account API requests, invalid/expired identity, cross-site writes, 401/403 privacy cleanup, account isolation and deletion, moderation and restricted DB permissions. Check served CSP, no-store on private responses, and no secrets/SQL/source files in public assets.
5. Capture hosted page performance at mobile and desktop widths (LCP, CLS, INP where measurable), actual API timings and error behavior. Run manual keyboard and screen-reader journeys; record device, browser and assistive technology. Fixture tests are not hosted acceptance.
6. Confirm approved current sources and exact address evidence before publishing; leave automatic monitoring, diagnostics and indexing disabled until separately accepted. Roll back to last reviewed artifact if a gate fails; do not roll back database migrations blindly.

Search launch preparation: see [search launch and monitoring](search-launch.md). The default seo-release.json keeps every route noindex. Explicit canonical origin and reviewed route approval are required before generating a sitemap. No deployment or submission is implied.
