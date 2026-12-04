# Owner-managed Cloudflare preview release checklist

This is a code handover, not a production deployment. Keep the static/Worker architecture.

- Node 22: npm ci --ignore-scripts; npm test; npm run build; npx playwright install chromium firefox webkit; npm run test:browser. Verify CI for exact commit. Serve only dist/ for static preview. For full-stack preview use the existing wrangler.jsonc Worker entry plus assets. Do not serve repository root.
- All pages retain noindex; no sitemap claiming indexed URLs or fabricated Product/Offer/Review schema. Canonical domain and release evidence must be confirmed before enabling indexability.
- Apply migrations 003–006 separately only with live-database approval. Use dedicated read/admin/account roles; never expose credentials. Configure separate Access policies and audiences and rate limits on diagnostics and authenticated endpoints. Keep diagnostics disabled until abuse protection.
- Require verified current price, exact fee/tax basis, eligible customer, expiry and source; missing address evidence means unknown. Archive remains historical. No provider source polling enabled.
- Verify actual Worker-to-Neon connection, access denial, privacy/deletion, cache and security headers, credential isolation and account moderation. Run hosted smoke and accessibility checks before launch. No production-readiness claim based only on fixture tests.
- Registry-resolved lockfile committed; npm ci and deterministic public asset rebuild checks. CI creates a downloadable source + dist preview archive with checksum. No deployment included.
