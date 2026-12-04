# NetKhoj implementation roadmap

1. Normalize the archived ISP audit and validate record identity, prices, eligibility and terms.
2. Maintain working static MVP and comparison tests; verify keyboard, responsive browser and accessibility behavior.
3. Verify official retail prices and exact terms, separating retail from regulatory tariffs and historical performance.
4. Provision only a dedicated approved database, execute prepared schema and archived seed, test RLS with separate roles.
5. Implement authenticated admin review, audit trail, publication approval and price revisions. Add granular fees, FUP and coverage evidence.
6. Configure CI, source monitoring subject to terms, and price alerts. Never auto-publish unverified extracted figures.
7. Prepare Cloudflare-compatible artifacts; owner deploys manually after QA, then launch when data is verified. Add SEO and transparent referral features later.

See memory.md for actual progress and blockers.

Database setup: [Neon PostgreSQL](neon-setup.md). Free database plan only; Cloudflare deployment is owner-managed. No hosting changes or paid resources authorized.
