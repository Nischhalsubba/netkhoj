# Neon PostgreSQL setup (zero-cost only)

Status: dedicated Neon Free PostgreSQL 17 database provisioned in Singapore; schema and seed applied and verified. No changes to existing Supabase projects. Do not create another database or rerun the initial schema. Cloudflare hosting will be managed manually by the owner; Vercel is not part of the active plan.

- Keep the migration-owner direct connection private (`DATABASE_URL_UNPOOLED`). Never use owner credentials in runtime code.
- Create a distinct non-owner LOGIN role via SQL without elevated privileges or BYPASSRLS. Grant netkhoj_reader only. Use its pooled TLS connection as `NETKHOJ_READ_DATABASE_URL` in server-only runtime secrets, not frontend or build-time public variables.
- Implement a Cloudflare-compatible server API using parameterized queries. Verify the Cloudflare runtime/driver compatibility and actual reader permissions before deployment. Admin review requires separate authentication, authorization and audit trail.
- The static MVP continues using the labelled archive and requires no database credential. Never include secrets or SQL files in dist/.

## Live migration result (2026-12-04)

24 providers, 50 plans, 100 archived offers, 11 priced providers, zero published/verified offers. Exact parity with GitHub archive across nine offer fields. RLS enabled on six tables; restricted-reader visibility test passed; temporary permissions rolled back. The frontend is not connected to Neon yet. Hosting is not a prerequisite for continued implementation.

See [Neon console](https://console.neon.tech/) and [Cloudflare documentation](https://developers.cloudflare.com/).
