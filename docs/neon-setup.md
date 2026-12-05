# Neon PostgreSQL setup (zero-cost only)

Status: dedicated Neon Free PostgreSQL 17 database provisioned in Singapore; schema and seed applied and verified. No changes to existing Supabase projects. Do not create another database or rerun the initial schema. Cloudflare hosting will be managed manually by the owner; Vercel is not part of the active plan.

- Keep the migration-owner direct connection private (`DATABASE_URL_UNPOOLED`). Never use owner credentials in runtime code.
- Create a distinct non-owner LOGIN role via SQL without elevated privileges or BYPASSRLS. Name the role `netkhoj_app` to match the Worker allowlist. Grant netkhoj_reader only. Use its pooled TLS connection as `NETKHOJ_READ_DATABASE_URL` in server-only runtime secrets, not frontend or build-time public variables.
- Implement a Cloudflare-compatible server API using parameterized queries. Verify the Cloudflare runtime/driver compatibility and actual reader permissions before deployment. Admin review requires separate authentication, authorization and audit trail.
- The static MVP continues using the labelled archive and requires no database credential. Never include secrets or SQL files in dist/.

## Live migration result (2026-12-04)

24 providers, 50 plans, 100 archived offers, 11 priced providers, zero published/verified offers. Exact parity with GitHub archive across nine offer fields. RLS enabled on six tables; restricted-reader visibility test passed; temporary permissions rolled back. The frontend is not connected to Neon yet. Hosting is not a prerequisite for continued implementation.

See [Neon console](https://console.neon.tech/) and [Cloudflare documentation](https://developers.cloudflare.com/).

## Ordered owner-only migration and runtime checklist

- Confirm the existing dedicated preview project/database and branch; confirm initial schema and 100 archived offers; take an approved recovery point and confirm Free limits. No new project, destructive reset or migration in this audit.
- Review and test 003_review.sql, 004_admin.sql, 005_account.sql and 006_alerts.sql (confirm actual filenames in db/ before execution) in disposable PostgreSQL first. Apply in numeric order, using the migration owner only; stop at the first error. Verify each migration's grants, RLS, audit/expiry, moderation and alert tests; preserve archive rows and zero published offers.
- Create restricted LOGIN roles netkhoj_app (netkhoj_reader), netkhoj_admin_app (netkhoj_admin), netkhoj_account_app (netkhoj_account). No ownership, direct table grants beyond documented reader access, BYPASSRLS or elevated roles. Verify actual grants and negative permission tests.
- Set server secrets NETKHOJ_READ_DATABASE_URL, NETKHOJ_ADMIN_DATABASE_URL and NETKHOJ_ACCOUNT_DATABASE_URL, with corresponding role usernames and TLS. Configure NETKHOJ_ACCESS_ISSUER, NETKHOJ_ACCESS_AUD, NETKHOJ_ADMIN_EMAILS and NETKHOJ_CUSTOMER_ACCESS_AUD; separate audiences and policies. Never paste secrets into repository or browser.
- Owner verifies actual Worker runtime, anonymous denial, separate identities, publication without modifying archive, account privacy and deletion. Use disposable fixtures rather than publishing test data to the live catalog. No live action authorized by this document.
