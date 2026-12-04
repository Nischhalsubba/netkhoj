# v0.11 evidence and release preparation

Goal: extend extraction, preserve complete-cost uncertainty, improve API safety and release reproducibility without changing live data. Current architecture remains static frontend + Worker + Neon. User requested 15 tasks; this scoped release addresses only the items with available evidence.

1. tests/release-readiness.test.cjs: prove new WorldLink listing handling, CGNet TV naming, fee/deposit semantics and credential URL rejection. Run red on isolated branch.
2. scripts/extract-candidates.mjs: support WorldLink's standard listing only with explicit VAT-excluded context; keep unknown eligibility, no automatic gross-up. Recognize CGNet Internet + TV as IPTV. No guessing unsupported providers.
3. core.js and calculator: separate included fees, excluded fees and refundable deposits; unknown mandatory fee inventory blocks exact totals. Keep estimates separate from actual quotes.
4. server/catalog.mjs: reject embedded URL credentials; test unauthenticated API with real Worker boundary. Keep noindex. Add preview release documentation and build verification.
5. Research ledger: cite retrieved official sources and limitations; record additional NTA licence entries as candidates, not verified active residential providers. No price publication, no user-location collection.
6. Expand browser smoke to Firefox/WebKit as separate CI gate. Do not claim complete accessibility or hosted QA. Lockfile requires genuine package registry resolution; do not fabricate. Figma work must preserve existing master and avoid paid credits.
