# Admin workspace v0.4

Code only; no Access app, runtime secret, login role or hosting project created. The static admin page is not a standalone authentication system. Use the Worker, not a public static-only deployment, for authenticated admin operations.

1. Apply db/003_review.sql then db/004_admin.sql to the dedicated Neon database after testing. Never rerun 001. Use distinct non-owner LOGIN roles: netkhoj_app inherits only netkhoj_reader; netkhoj_admin_app inherits only netkhoj_editor. Do not use owner credentials in runtime.
2. Configure Cloudflare Access for /admin* and /api/admin/* with an allowlist. Set ACCESS_TEAM_DOMAIN (https://team.cloudflareaccess.com), ACCESS_AUD (application audience), ADMIN_SUBJECTS (comma-separated exact signed subject IDs), NETKHOJ_READ_DATABASE_URL and NETKHOJ_ADMIN_DATABASE_URL as server-side runtime settings. Never expose secrets in browser files. All admin endpoints fail closed without valid signature, issuer, audience, expiry and authorized subject. POSTs require same-origin JSON.
3. Open /admin.html after Access authentication. Queue shows archived/draft/published records; create draft with provider URL, plan identity and amount. Review exact evidence, confirm tax-inclusive amount, date and expiry within 30 days, then explicitly publish a new revision. Archive and previous revisions are preserved. Unknown eligibility must be clarified by a new draft. Do not publish private notes; the review note is public.
4. Admin role executes only three audited database functions, with no direct table privileges. This is owner/editor authentication, not customer account registration. No automated publication.
5. Test Access configuration, browser layout and Worker-to-Neon connectivity on the owner's deployment before exposing admin access. Read-only static preview still works without credentials.

Official reference: https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
