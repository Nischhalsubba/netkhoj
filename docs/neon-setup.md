# Neon PostgreSQL setup (zero-cost only)

Status: dedicated Neon Free PostgreSQL 17 database provisioned in Singapore; schema and seed applied and verified. No changes to existing Supabase projects. Runtime credential and Vercel linkage pending. Do not create another database or rerun the initial schema.

1. Open https://vercel.com/marketplace/neon and select the Free plan (no payment method required). Alternatively create a dedicated Neon Free project named netkhoj via https://console.neon.tech/. Select Singapore if available; do not enable paid plans or metered add-ons. If the UI quotes a nonzero charge, stop.
2. Use a dedicated NetKhoj preview database, not any existing app. Link it to the NetKhoj Vercel project only for Preview. For a direct Neon-managed project, set connection variables in the Vercel dashboard. Do not paste connection strings into chat or git.
3. Keep the migration-owner direct connection private (`DATABASE_URL_UNPOOLED`); never use an owner/neon_superuser login in application code. Run `psql -X -v ON_ERROR_STOP=1 "$DATABASE_URL_UNPOOLED" -f db/001_initial.sql`, then `db/002_seed.sql`, then `db/verify.sql` using the same command. The first migration creates a NOLOGIN reader role; seed is idempotent. The verification transaction rolls back its test fixtures. Do not rerun the first migration on an existing schema.
4. Create a separate LOGIN role through SQL (not the console's default privileged role), with no ownership, no elevated memberships and no BYPASSRLS. Grant netkhoj_reader only. Store its pooled TLS connection string as `NETKHOJ_READ_DATABASE_URL` in Preview server-only environment variables. Do not assign any database credential to NEXT_PUBLIC_* or include secrets in dist/.
5. Confirm 24 providers, 100 archived offers, 11 distinct priced providers, zero published archived rows, all six tables protected by RLS, reader cannot modify records, and only current verified offers of approved providers are visible.
6. Future server API must use the restricted reader credential and parameterized queries; admin access needs a separate authenticated authorization and audit workflow. The current static preview continues to use the labelled archive and does not use live DB credentials. Do not expose migration/admin credentials to static builds.

Official integration docs: https://neon.com/docs/guides/vercel-managed-integration and https://vercel.com/docs/postgres.

## Live migration result (2026-12-04)
24 providers, 50 plans, 100 archived offers, 11 priced providers, zero published/verified offers. Exact parity with GitHub archive across nine offer fields. RLS enabled on all six tables; actual restricted-reader visibility test passed; temporary permissions rolled back. The static preview is not connected yet. Vercel project creation returned 403; owner must import the GitHub repository into the authorized Hobby workspace or grant project creation access. Never reuse an unrelated database.
