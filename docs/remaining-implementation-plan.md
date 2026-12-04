# Remaining implementation plan

Scope: code-only, no hosting changes, new paid resources, live migrations or unverified publication. Keep current static/Worker architecture until a separate framework migration is justified. 

1. Customer identity: reuse maintained jose verification, separate Access audience and role, fail closed; account creation on first authenticated write. Never trust a client identity. 
2. Sync: explicit device-to-account and account-to-device operations, 20 validated comparisons, optimistic revision to prevent silent overwrite; account deletion; no background synchronization or secrets in browser.
3. Reviews: signed account submits pending review; one per provider, moderation via separate admin role, public projection strips identifiers. No fabricated review or claim of verified subscriber status.
4. Notifications: explicit consent and verified identity matching; implement in-app checks first; delivery requires configured service and opt-out, never use archived prices.
5. Data and release: approve source terms, extract source-specific structured offers with evidence, verify official provider roster and address evidence, review before publication. SEO stays noindex until approved release. Hosted QA, rate limits, live migrations, secrets and external identity setup remain deployment gates.

Test gates: red contract tests, green Node, disposable PostgreSQL permission and cross-account isolation checks, browser fixture tests, memory guard; do not claim full production readiness from fixture success.
