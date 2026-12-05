# NetKhoj — Project memory

Last updated: 2026-12-05 (Asia/Kathmandu)
Repository: Nischhalsubba/netkhoj | main | public (owner approved)

## Resume here
Read this file, AGENTS.md, README.md and the current git status/log before modifying anything. Treat the actual repository and test results as authoritative. Do not assume prior chat access. Check existing work before creating duplicate files or resources.

## Goal and decisions
Independent Nepal residential ISP comparison platform. Free discovery; transparent pricing, eligibility, evidence and comparison. NetKhoj is a working name. Current MVP is dependency-free HTML/CSS/JavaScript; proposed production stack is Next.js/TypeScript and Neon PostgreSQL; Cloudflare hosting managed manually by the owner. Vercel is retired from the active plan. Unknown values stay null/NA, not zero. New connection, renewal, subscription-only and total cash outflow are distinct. Regulatory tariffs are not retail offers. Coverage leads are not address confirmation. No unsupported nationwide ranking. No paid infrastructure or domain purchases authorized. Keep private links, credentials, tokens and confidential notes out of public git.

## Current baseline
- 2026-12-03: archived Nepal ISP research normalized into 24 provider entries and 100 offers from 11 providers; no live re-verification. Original source workspace is private; public provider links are preserved.
- 2026-12-04: owner created public GitHub repo; initial README commit 16b466357f4705292fc2898b43fe354b1bab11e3.
- 2026-12-04: import static MVP, CSV/JSON/JS data, original 10 core tests, prepared SQL schema and regenerated archived seed, implementation notes, memory log and repository instructions. Original local core suite rerun: 10 passed, 0 failed. Dataset checked for 24 providers, 100 unique records, valid provider references, nonnegative prices, positive terms/speeds, unknown verification dates. Public copies omit private source links. SQL not executed; browser QA and remote CI not yet verified.
- Supabase quota blocker resolved: dedicated Neon Free PostgreSQL 17 database in Singapore on preview branch is provisioned, migrated and seeded (24 providers, 50 distinct plans, 100 archived offers, 11 priced providers). All six tables have RLS; public reader sees zero unapproved/archived offers. No Cloudflare deployment or real runtime DB connection confirmed; admin/account/review/alert code exists, but configuration and live migrations 003–006 remain pending. No domain registration or paid services.

## File map
- index.html / app.js / core.js: frontend and comparison logic.
- data.json / data.js / offers.csv: archived seed snapshot, not live offers.
- db/001_initial.sql / db/002_seed.sql: prepared schema and archived data; never execute on unrelated project.
- tests/core.test.cjs: run `node --test tests/*.cjs`.
- docs/implementation-plan.md: roadmap.
- AGENTS.md: change and handover contract.
- scripts/check-memory.sh: check that a code-changing diff includes this file.

## Next tasks (priority order)
- [x] Chromium fixture smoke tests at 320/768/1024/1440 px; saved comparison reload/remove, coverage navigation and disabled catalog/diagnostics passed.
- [x] Local cross-browser smoke tests: Chromium, Firefox and WebKit; bounded diagnostics Chromium.
- [x] Automated axe WCAG A/AA checks on eight route templates, Chromium, passed in v0.12.
- [ ] Manual screen-reader/keyboard, authenticated states, additional breakpoints and hosted Worker/Neon QA.
- [ ] Verify official ISP prices, dates, eligibility, taxes and source evidence; expand licensed ISP roster.
- [x] Provision dedicated Neon Free project; apply schema/seed; verify archive parity and reader policies.
- [x] Implement read-only Cloudflare Worker catalog API with parameterized queries, server-only credentials, bounded pagination and explicit archive/verified modes; merged in v0.3 and contract-tested.
- [ ] Provision restricted runtime login/secret only when owner requests deployment; verify actual Worker-to-Neon runtime connection.
- [x] Implement owner-only offer review CLI, revision history and publication audit SQL; disposable PostgreSQL tests passed.
- [ ] Apply db/003_review.sql to dedicated live Neon after explicit database-migration instruction; no live review or publication yet.
- [x] Implement admin GUI, signed admin identity, new ISP/plan/offer draft creation and reviewed publication; v0.4 merged, 34 Node tests and PostgreSQL admin/reader permission fixtures passed.
- [ ] Apply db/004_admin.sql after 003 when live migrations authorized; owner configures Cloudflare Access and separate admin runtime secret.
- [x] Verify Node, static build and PostgreSQL 17 CI jobs (run 47290494957).
- [x] Prepare Cloudflare-compatible Worker configuration, security headers and allowlisted static build; owner deploys manually.
- [x] Commit genuine registry lockfile, use npm ci, verify deterministic asset rebuild and generate downloadable Cloudflare preview artifact.
- [ ] Hosted Worker end-to-end QA and branch protection configuration. No automatic hosting changes.
- [x] Implement historical area coverage discovery, static ISP profile pages, source-monitoring code and manual workflow; v0.5 merged, 44 tests and build passed.
- [x] Offline candidate extraction for Nepal Telecom, CGNet, WorldLink, WiFi Nepal, SajiloNet, NepaLink and Websurfer (candidate-only); source fingerprint review CLI, exact renewal matching and preview-safe metadata.
- [ ] Approve eligible sources, establish reviewed baselines, validate live source formats and expand remaining ISP adapters. No automatic schedule or live provider fetching enabled.
- [x] Device-local saved comparisons and manual exact-plan verified price tracking; v0.6 merged.
- [x] Opt-in bounded connection diagnostics (disabled by default) implemented and tested; v0.7 merged.
- [x] Implement private customer account comparison sync, separate signed identity validation, account deletion and moderated customer reviews; v0.8 merged and CI passed.
- [x] Implement opt-in automatic in-app price change notifications from actual verified revision publication events; v0.9 merged and CI passed.
- [ ] Live migrations 005/006 and customer identity/runtime secret setup require owner authorization/configuration. Email/push delivery is not implemented; in-app notifications do not use any external messaging vendor.
- [x] Address evidence shape/freshness validator and official coverage enquiry links (no addresses collected; not provider authentication).
- [ ] Obtain authoritative exact-address confirmation/integration, independently verify current prices/eligibility and active residential coverage; retain noindex until release approved. Sustained speed tests are distinct from implemented bounded diagnostics.
- [x] Figma representative inventory: 11 desktop, 11 mobile, 11 tablet, 6 illustrative state screens; 3 original components + 5 component sets (20 variants); 308 stored navigation actions, 6 flow starting points; structural bounds and target checks passed.
- [ ] Full prototype player playback, form/validation edge-state coverage, complete code-aligned component inventory and visual/accessibility acceptance; no framework migration claim.

## Change log
Append a dated entry for every code/config/schema/data change in the SAME commit or PR. Record changed files, rationale, verification commands/results, unresolved issues and next action. Do not fabricate test or deployment status. Keep the latest state and next tasks current; preserve prior entries. Never store secrets or private links here.

### 2026-12-04 — CI and memory guard
- Imported MVP on main at 3204f19485ee4bc5ab1a43253c27163835ca7b66. Read back all 15 files, checked data counts, archive status, and absence of private Notion URLs.
- Added .github/workflows/ci.yml to run the Node test suite and enforce memory.md updates for code/config/data changes in each push to main or pull request diff. The guard was exercised in a temporary git repository: missing memory update rejected; code plus memory accepted; docs-only accepted; initial push handled. Remote CI execution and required branch protection not yet verified.
- Next: inspect first workflow run, then continue browser/data QA and database approval.

### 2026-12-04 — v0.2 responsive MVP and correctness
- Changed core.js, app.js, index.html, design.css, tests/core.test.cjs and docs/design-system.md. Fixed explicit zero/invalid budget handling, enforced positive integer speeds/terms and strict price-basis filters. Added reset action, improved focus handling, keyboard-accessible scroll regions, semantic section headings, responsive grid and selected-plan treatment. No changes to archived prices.
- Local test-first verification: six additional tests; four failed against original code; all 16 passed after fixes. Chromium in-memory rendered local source at 320, 768, 1024 and 1440px; exercised zero budget, reset, four-plan maximum, comparison, clear, unknown renewal and one-year ownership; no page errors or page-level overflow. Hosted/browser navigation blocked by environment; not a hosted smoke test, full screen-reader/axe test or cross-browser certification. Local data used the original archived snapshot.
- Remaining: live verification, hosted smoke tests, shareable filters, full Figma library, production backend/admin, and deployment subject to authorization. CI remote run not yet confirmed.

### 2026-12-04 — source review and data QA
- Confirmed GitHub Actions run 47288586676 completed successfully for a6ea3689d30828c124886b1664b2d93ba6b80eda.
- Reviewed cached official Nepal Telecom, WorldLink and CGNet pages; Vianet page inaccessible. Nepal Telecom regular 1/3/12-month plan labels corrected from Internet only to Internet + telephone across JSON, browser JS, CSV and SQL seed (15 records). No price changes or verified-status promotions. Added docs/source-review-2026-12-04.md and tests/data.test.cjs. Local suite: 19 passed; new label regression failed before fix. SQL remains unexecuted.
- Figma file not created because several teams are accessible and destination selection required; implemented code design system remains available. Supabase organization confirmation and any cost approval outstanding. Existing Vercel Hobby plan is noncommercial; public production deployment not initiated. Full provider verification and accessibility/hosted QA outstanding.

### 2026-12-04 — deployment preparation
- Confirmed CI run 47288860907 passed for commit 2c43c564c8e76e5ce3bab2b690c7c8438e5db92c. Added package.json, scripts/build.cjs, vercel.json, dist exclusion and CI build check; updated README. Local build created exactly five public assets and excluded database/memory files; 19 local tests passed. Security headers configured for a noindex static preview; hosted enforcement not tested. No deployment created; avoid automatic production deployments until review. Vercel Hobby supports personal noncommercial use only. Supabase and Figma destinations require explicit selection; no paid resources provisioned.

### 2026-12-04 — Neon migration and database test coverage
- Owner explicitly selected Neon PostgreSQL, $0 additional cost only; Vercel Marketplace returned Free (no payment method), 1 GB/project, 100 CU-hours/project, max 100 projects. No Neon integration installation exists; Neon plugin not installed. Existing Supabase projects untouched after quota refusal.
- Replaced Supabase auth.users dependency and anon/authenticated policies in db/001_initial.sql with standalone PostgreSQL NOLOGIN netkhoj_reader, explicit SELECT privileges, RLS and text reviewer subject for future server authorization. Existing seed retained (24 providers/100 archived offers); db/verify.sql adds count, access and publication/expiry assertions inside rollback transaction. No real Neon migrations run. Added disposable PostgreSQL 17 CI service, docs/neon-setup.md, README and roadmap updates; remote checks pending at commit time. No secrets committed. Static MVP remains archive-based, no server API connected.
- Figma master file created in approved workspace previously; canvas completion pending. Preview-only Vercel hosting previously authorized; no production deploy approved.

### 2026-12-04 — database CI and provisioning outcome
- GitHub Actions run 47290494957 completed successfully on d92109a6e5d87e91a35cc7ea953b4116f9abed74: browser-core tests, build and memory guard passed; disposable PostgreSQL 17 job applied schema, seeded 24 providers/100 archived offers, checked RLS and publication rules, reran seed and verified counts. This proves the test database, NOT a live Neon import or connection.
- Vercel Marketplace listed Neon Free, but no installed Neon integration; the Neon plugin requires owner installation/connection. Vercel team project lookup found no netkhoj project. Creating a restricted preview-only Vercel project returned 403 forbidden (no project-creation permission); no authenticated Vercel CLI available. No cloud resources created or charges incurred.
- Next: connect Neon plugin or manually provision a dedicated Free project, and create/import netkhoj in the approved Vercel Hobby workspace for noncommercial preview. Verify scoped access, use migration-owner URL only for migration, configure restricted reader credential only server-side, verify real database, then implement and test server API. No production launch approved.

### 2026-12-04 — live Neon database migration and verification
- Neon connected; dedicated PostgreSQL 17 project provisioned in Singapore, default preview branch, fixed 0.25 CU, Free subscription confirmed. No paid upgrade and no existing Supabase projects modified.
- Resumed from commit 37a99eaf7ed156312a91380c16377e1f21f219a5. Confirmed target database netkhoj initially had zero public base tables and no reader role. Applied all 22 schema statements and 224 seed INSERT statements using separate successful transactions. Counts: 24 ISPs, 50 distinct plans, 100 offers, 11 priced providers, 100 archived records, zero verified or published records. Compared all 100 rows against GitHub data.json for provider, speed, variant, term, price, eligibility, price basis, status, source (zero mismatches and missing rows).
- Confirmed RLS on all six tables, three SELECT policies, NOLOGIN netkhoj_reader without elevated attributes or write privileges, no read access to the three internal evidence/fee tables. Live role assertion temporarily impersonated netkhoj_reader within an exception-rollback block: zero visible ISPs/plans/offers and no write/log access. Follow-up confirmed temporary role permission rolled back, 100 offers retained, zero published. Positive publication and expiry fixture tests previously passed in disposable PostgreSQL CI; no test fixture published to live database.
- No runtime login or credentials created, no server API or Vercel deployment verified. Vercel project lookup still returned no netkhoj project; prior 403 on creation remains the independent hosting blocker. Figma canvas and remaining app features pending. Next: obtain/create a noncommercial preview project, configure a restricted runtime connection, then implement server reads and admin review workflow.

### 2026-12-04 — hosting decision superseded
- Owner explicitly instructed to ignore Vercel and use Cloudflare manually. Vercel project permissions are no longer an active blocker; do not request Vercel access, provision Vercel resources or perform hosting changes. Existing vercel.json retained as inactive legacy configuration. Historical log entries remain for audit but are superseded by this decision.
- Neon Free database, current schema and archived seed remain unchanged. Continue development independently of hosting: server-side restricted reader, publication/admin workflow, Figma and data verification. Current static MVP builds with npm run build into dist/; prepare Cloudflare security headers and test actual hosted responses before release. Keep noindex and archive notices; do not expose secrets in static output. Owner handles deployment. No new resources or cost.
- Updated memory.md, README.md, docs/neon-setup.md, docs/implementation-plan.md and AGENTS.md to align with manual Cloudflare hosting. Documentation-only change; no runtime changes or new tests claimed.

### 2026-12-04 — code-only v0.3 catalog and review workflow
- Owner requested code only; no hosting operations. Retained static HTML/JS frontend for this iteration rather than disruptive Next.js rewrite. Added shareable query state and up-to-four selection, explicit archive/verified mode with empty/error states and safe source URLs. Added Cloudflare Worker read-only catalog endpoint using restricted netkhoj_app login, parameterized SQL, bounded pages, no secret in public assets; Cloudflare _headers and worker config. Added pinned Neon driver, test suite, SQL review migration and owner-only CLI for manually verified revisions with audit and preserved archive. Review SQL not yet applied to live Neon; no offer published. Admin GUI and identity integration still pending.
- Test-first local red: five new contract tests failed because features were absent. Remote CI will verify implementation (Node, static asset build, PostgreSQL review fixtures). Local npm registry DNS unavailable; dependency install and full integration verified via CI if successful. No runtime credentials generated or hosting deployed. Continue by checking CI, applying review migration on dedicated DB when appropriate, creating restricted runtime credential, and testing actual Worker with owner-managed deployment. No paid resources.

- v0.3 first CI run 47292654935: all 27 Node tests, pinned dependency import, six-asset build and memory check passed; PostgreSQL job failed because the legacy expiry test fixture inserted two simultaneously published revisions of the same identity, prohibited by the new unique index. Fixed fixture by using a distinct term for expired record. Re-run required; no production data changed.

- Verification rerun 47292767838: both checks and PostgreSQL jobs succeeded; dependency install/import, 27 Node tests, six-asset build, memory guard, archive seed/idempotency/RLS and review revision/expiry/audit fixtures passed. PR #1 squash-merged to main at 4b93cdda4b7b042d581ba4c5be2d77c807a49f76. Read-only API unit tests use injected query boundary, not a real Worker-to-Neon connection. Cloudflare deployment and restricted runtime login remain unconfigured; no live review migration applied. No new paid services. Local npm DNS prevented local dependency install; CI install succeeded. Remaining full application features and browser QA are not complete.

### 2026-12-04 — v0.4 admin work in progress
- Added test-first contracts requiring unconfigured admin APIs and page to deny access. Work on feature branch only; expected red before implementation. No live DB/hosting changes.

- Red CI 47294203753: 27 existing tests passed, 2 new admin boundary tests failed (unconfigured API returned 404, page exposed asset with 200). Added fail-closed Access JWT verification (jose pinned), protected admin route, same-origin bounded JSON mutations, separate least-privilege admin credential contract, accessible queue/draft/review UI, migration 004 with narrow SECURITY DEFINER admin functions, SQL fixtures, tests and owner handover. Review publication creates revision and audit without changing archive. Public account registration not implemented. No live migrations, credentials, Cloudflare provisioning or publication. CI green verification pending at commit time.

- Green CI 47294633082 completed both jobs successfully: 34/34 Node tests, nine public assets build, memory guard, PostgreSQL schema/seed/idempotency, revision and admin draft/publication/least-privilege assertions. PR #2 squash-merged at 2da9aa4e1ecc1064601747debf521838eb01d863. No actual hosted Access JWT/Worker connection or browser UI QA, no live migration 003/004, no public accounts. No credentials, data publication or hosting writes. Next code focus: verified-source monitoring workflow, user-facing discovery features and end-to-end browser tests. Owner handles deployment.

### 2026-12-04 — v0.4 publication hardening
- PR #2 merged by concurrent repository update. Retained jose-based admin workspace and null-safe drafts. Ported stricter tax-inclusive pricing and mandatory expiry within 30 days, CLI parity, protected admin assets, ignored local secret files and regression tests. Alternate PR #3 superseded. CI pending. No live migration or hosting writes.

- Final hardening CI 47295036370: 35/35 Node tests passed, 9 public assets built, memory guard passed, PostgreSQL integration checks passed. PR #4 squash-merged at e8b8bb8771b9bc80bc41c8e70807c6a230ff223b. Duplicate PR #3 closed without merging; retained branch for history. Admin code is not a configured live authentication service; no live DB migration 003/004, credentials, Access or Cloudflare deployment. Next: source-monitoring workflow and public discovery features; browser/end-to-end QA remains pending. No paid services or published prices.

### 2026-12-04 — v0.5 test-first discovery and source monitoring
- Added contracts for approval-gated source observations, change detection, failure preservation, safe URL handling and explicit coverage leads/provider page escaping. Implementation pending; expected red on feature branch. No provider contacted or price changes.

- Red CI 47296229853: 35 existing tests passed; all nine new tests failed because monitor/discovery modules were not implemented. Implemented approval-gated source observation CLI with bounded requests, no redirects, SHA-256 fingerprints, review-required status and preserved baseline; generated disabled manifest from existing source URLs, manual workflow (no schedule), no provider calls. Added location-lead UI, generated 24 archived provider detail pages and directory index, noindex, navigation and static asset safety checks. Updated package to 0.5.0 and docs. Green CI pending. No data publication, hosting or live database changes. Area results are historical leads, not address availability. Notifications, actual source approval and extraction, accounts, reviews, speed tests, full SEO and hosted QA remain pending.

- Green CI 47296524924: 44/44 Node tests, PostgreSQL checks, 13 allowlisted assets and 25 generated provider pages, memory guard passed. PR #5 squash-merged at 42e907667b912ad2150ffd9a730b1e427aca12e6. Source-observation workflow is manual with all 24 URLs unapproved; no actual provider requests or verified price changes. No deployment, live DB changes or paid resources. Next: customer-side saved comparisons and account/review workflows, speed measurement, notification delivery, browser QA. Historical coverage only; all pages remain noindex.

### 2026-12-04 — v0.6 local saved comparisons and price tracking
- Added test-first contracts for saved comparison snapshots, exact plan-identity matching, source separation, unknown prices, ambiguous matches and bounded local storage. Implementation pending; no deployment or live DB writes.

- Red CI 47299565407: 45 passed / 7 failed due missing saved module (one rejection test initially passed because import threw; corrected to load module outside assertions). Added saved.js and saved-ui.js, local snapshots capped at 20, exact verified identity matching and conservative unavailable/ambiguous/historical states, manual check button and remove/open actions. No consumer account or automatic notifications. Added pinned Playwright browser smoke test against local built assets, responsive widths, save/reload/remove and coverage navigation. Build allowlist now 41 files. Green CI pending. No hosting, database or paid changes.

- PR #6 merged at 605158aafb97b9bde78ab5fd534bc770c87a9510 before verification completed. CI 47299805846: 52/52 Node tests, asset build and PostgreSQL succeeded; Playwright 1.51.1 installer rejected ubuntu26.04-x64, browser tests and memory guard skipped. Main push run 47299901055 also failed. Pin CI runner to Ubuntu 24.04 to restore compatibility; browser verification not yet passed. No deployment or DB changes.

- CI fix PR #7 merged at 2f3a23887c5e18c479f927634e790a69d6e6ec91 after run 47300602525 passed JavaScript, Chromium, build, memory and PostgreSQL checks. v0.6 saved comparisons verified in a local fixture browser, not live Worker.

### 2026-12-04 — v0.7 bounded connection diagnostics
- Test-first contracts for disabled-by-default, no-store, bounded binary transfer endpoints, same-origin uploads, allowed methods and measurement math. Expected red before implementation. No real network load test or hosting changes.

- Red CI 47300805198: 52 existing tests passed; seven new diagnostic tests failed because feature modules were absent. Added server/connection.mjs, connection measurement math, opt-in page and UI with cancellation/timeout, fixed binary transfer sizes, same-origin upload and no persistence. Worker flag defaults disabled; require rate-limit/abuse protections before public enablement. Added unavailable-state browser regression, build allowlist now 45 files, v0.7.0 package/docs. Green CI pending. No live tests, hosting or DB writes, no costs. Short edge estimates are not a sustained speed benchmark.

- Green CI 47301023278: 59/59 Node tests, Chromium fixture smoke, 20 public assets plus 25 provider pages, PostgreSQL and memory guard passed. PR #8 merged at 1e151c62d1e3cdec863b987bf09332f10525dda3. Reused existing branch rather than duplicate its implementation. Diagnostics disabled by default, no live load testing or hosting changes.
- Added successful-path browser integration test (tests/browser/connection.test.mjs) against the actual diagnostic handler on loopback, checking consent, three pings, exact transfer sequence, numeric results, mobile overflow and stop-button reset. No real internet benchmark. CI pending for this extra test.

- PR #9 passed CI 47303170037 (enabled diagnostic loopback and existing browser tests), merged at 44bc0b287890afd1bec26038da0323c264b05d98. No hosted load test.

### 2026-12-04 — v0.8 account and review foundations
- Remaining implementation plan and account API contracts added on isolated feature branch; expected red. Plan uses separate customer Access audience and restricted account RPC role, optimistic sync and moderated reviews. No external identity setup or live database mutation.

- Red CI 47303683865: 59/67 Node tests passed; eight new account contracts failed because module absent. Implemented separate customer Access audience authentication, private account sync with revision checks, account deletion, pending user review submission, admin moderation and sanitized public read; migration 005 with restricted RPC grants and disposable SQL tests. Added account/reviews pages and moderation UI. Externally managed identity selected; no live registration configured. No live data/migration/hosting actions. Build 51 files, green CI pending. Notification delivery, source verification, public SEO and hosted QA remain outstanding.

- PR #10 CI 47304060896 passed Node, PostgreSQL account role/isolation/moderation fixtures, Chromium, asset build and memory guard; merged at 71e287f7788a893060f9d4a87d45c36c6bc49976. Customer identity and migrations remain unconfigured in live environment.

### 2026-12-04 — v0.9 automatic in-app price notifications
- Added test-first API contracts for opt-in, private notification reads and opt-out. Plan: derive watches from actual verified database revisions referenced by synced comparisons; generate deduplicated notifications on reviewed future publication; no emails, polling schedule, archive-derived prices, or new resources. Red pending.

- Red CI 47304323776: 68 passed, 3 failed (new alert routes returned 404). Added authenticated private inbox/preference routes, SQL migration 006 opt-in watch derivation from actual verified revision IDs, publication-triggered deduplicated price deltas, 100-entry cap and cascading opt-out/deletion. Account UI and disposable SQL fixture test added. No email/push, no live changes. Green CI pending.

- CI 47304550617 exposed ambiguous PL/pgSQL trigger OLD versus SQL alias old. Renamed joined revision alias to prior; rerun full checks. No live DB changes.

- Green CI 47304730134 at head 6f64b1e7533691c9c7c82721655ffdc6bbeb4111: 71/71 Node tests, 2/2 Chromium browser tests, PostgreSQL migrations/seed/permission and alert fixtures, build (26 public assets + 25 provider pages = 51 files), memory guard all passed. PR #11 merged at bec0cb5215fc8ce7d4b2e942d607c66b9c5268a1. In-app notifications are opt-in, tied to actual reviewed revision publication, deduplicated and privately stored; email/push not implemented. No hosting changes, live migration, provider fetch or paid resource. Main remains a preview codebase; verified source extraction, fresh data, cross-browser/accessibility checks, reproducible lockfile, runtime configuration and hosted QA are outstanding.

### 2026-12-04 — v0.10 evidence extraction
- Added test-first contracts for offline source-specific extraction of NT internet/telephone table and CGNet new-user cards. Synthetic fixtures only; cached official source structure inspected, no live tariff verification, no publication. Unknown fee/eligibility/tax fields remain unresolved. Red pending.

- Red CI 47308559150: 71 existing tests passed, 8 failed because extraction module absent. Added offline NT regular voice bundle and CGNet new-user Wi-Fi 6 candidate adapters with strict source/format checks, conflict rejection, bounded input and evidence fingerprints; unknown fields remain unknown. CLI produces only local ignored review JSON. Cached source structures inspected, synthetic fixtures used; no current prices verified, no monitoring approval, fetch automation, live database or hosting changes. v0.10.0 CI pending.

- PR #12 merged at 1e67b4ed9c770c4e0853bc596d09e809d20a59c3 after CI 47308795443: 79/79 unit tests, 2/2 browser tests, PostgreSQL and build passed. v0.10 complete for two offline adapters only.

### 2026-12-04 — v0.11 evidence and release readiness
- Added focused tests and implementation plan; expected red. Current official source retrieval is incomplete/cached, no current price or active licence claims. No external writes or deployment.

- Red CI 47310657296: 80/87 tests passed; seven failed for missing WorldLink adapter, CGNet TV alias, fee-cost function and credential-bearing source URL rejection. Worker auth boundary already passed. Added third adapter, CGNet correction, explicit complete-fee estimator (upfront vs nonrefundable), source URL hardening, Firefox/WebKit smoke expansion and research/release docs. NTA review candidate ledger does not claim active residential providers; all current archived prices unchanged. CI pending. No hosting, live migration, paid resources or publication.

- PR #13 merged at 92a124434ff5cdb1703cd5869838931ee5abd1a6 after CI 47310979467: 87/87 unit tests, 4/4 browser tests across Chromium/Firefox/WebKit (enabled diagnostics Chromium only), PostgreSQL and 51-file build passed. Source audit documented nine unconfirmed NTA licence candidates. No archive mutation or live changes.
- Figma existing private master was empty; created three discovery frames (1280/768/390), three local main components, code-aligned color and numeric variables. Rechecked bounds after tablet/mobile text fixes and button height correction. This is partial design work, not full design/prototype acceptance. Private file key kept out of public repository.

### 2026-12-04 — dependency resolution and release artifacts
- Add isolated registry-resolution CI step printing only generated public dependency metadata between delimiters. This permits exact lockfile recovery without secret exposure. No automatic commits, cloud deployment or price publication. Verification pending.

- CI 47311488039 passed 87/87 unit, 4/4 browser tests, PostgreSQL and build. Recovered registry-generated lockfile from exact CI job log; verified package roots, registry hosts and integrity fields. Committed real lock, switched CI to npm ci, removed temporary export, added deterministic public asset rebuild verification and downloadable GitHub Actions preview archive/checksum. No deployment. New CI pending.

- PR #14 merged at d1add0eabd91b308dc9fa9b3d8ca9d28b8b13908 after CI 47346108817, locked npm ci, deterministic public asset rebuild and PostgreSQL/browser checks passed. Preview release artifact 15847856963 expires 2026-12-11. Figma: added eight representative desktop screens using existing tokens/components; full mobile variants, prototype wiring and visual acceptance pending.

### 2026-12-04 — v0.12 evidence and accessibility
- Test-first contracts for WiFi Nepal VAT/renewal extraction, exact renewal matching, reviewed monitor baseline update, conservative address-evidence classification and axe WCAG checks on eight route templates. Added pinned axe-core test dependency; temporarily resolve its lock in CI and permit core test failure solely for red-stage observation. Restore mandatory gates and commit generated lock before merge. No live price or coverage confirmation, no deployment.

- Red CI 47346738289: 87/92 unit tests, 4/5 browser tests (new WebSite microdata absent), PostgreSQL passed. Recovered genuine axe-core lock; compared dependencies by key rather than JSON key ordering. Implemented WiFi Nepal candidate adapter, exact renewal lookup, source-review CLI, address evidence shape/freshness classifier, provider enquiry links, FUP label, preview metadata, accessible labels/table scopes. Restored mandatory locked installs and test gates; v0.12.0. Source recheck and audit added. Figma added eight representative desktop layouts and fixed nested button height after visual inspection. Green CI pending. No live changes, paid resources or publication.

- Green CI 47347700051 (8c485ccf9ca032f8b27416f817d954aa360a3ec3): 92/92 unit tests, 5/5 browser tests (including axe on eight route templates), PostgreSQL migrations/permissions, locked npm install, 51-file deterministic rebuild and memory guard passed. PR #15 merged at 6544c2107bdb5391099a0c847d7bf667e36da9b2. Preview artifact 15847924044 expires 2026-12-11; includes source, lockfile, Cloudflare config, dist and checksum. No live deployment or migration.
- Figma final structural check: 23 top-level screen frames (11 desktop, 11 mobile, 1 tablet), three existing main components, no overlapping screen bounds, 200/200 intended native navigation actions read back, 2 prototype starting points. Inspected comparison and mobile calculator screenshots; corrected oversized nested button and rejected self-link. Playback, complete state interactions and comprehensive tablet/variant QA remain open. Private Figma file key deliberately omitted from public repository. No paid generation.
- Source recheck ledger includes four draft adapter formats, FUP policy and NTA register observations; official sources returned conflicting crawl dates, no current retail prices, active licence roster or precise premises availability verified/published. All 100 archived offers unchanged, all source-monitor approvals remain disabled. See docs/preview-audit.md and docs/source-recheck-2026-12-04.md. The v0.12 preview was not production-ready.

### 2026-12-04 — v0.13 evidence and security
- Added six test-first contracts for SajiloNet and NepaLink source parsing, explicit unknown fields, mixed-audience JWT rejection and cross-site moderation denial. Scoped plan recorded. No live data or external changes. Red CI pending.

- Red CI 47357733889: 94/98 tests passed; four failures for two missing source adapters and the mixed-audience/cross-site moderation gaps. Added strict SajiloNet and NepaLink parsers, audience separation and cross-site moderation denial; v0.13.0 metadata. Source ledger records conflicting page copies, separate fees and unavailable licence reconciliation. No archive, live DB or hosting change. Figma: ten missing 768px tablet layouts created by adapting existing mobile frames, navigation remapping and validation pending. Green CI pending.

- PR #16 merged at 36e9042aa6167907074853c4d2d3811e4399495a after green CI 47358016321: 98/98 unit and API, 5/5 browser, PostgreSQL and deterministic build passed. Release artifact 15853289270 expires 2026-12-11. Figma 10 tablet frames created, 100 tablet links verified, 3 starting points, 3 new sets with 12 variants created. Further audit pending.
- Added authenticated account browser fixture with actual account handler and local storage-query double: keyboard skip, axe, consent, review and session-loss privacy cleanup. No real sign-in or screen-reader test. Red-stage expected session-loss cleanup failure. Regulatory follow-up records PDF screenshot failure and historical notice, no new published data.

- Red CI 47358592657: 98/98 unit tests; five existing browser tests passed. New signed-account simulation passed keyboard, axe, mobile width, consent and submission checks but failed session-loss privacy (workspace stayed visible). Root cause: API error only updated text, leaving authenticated state intact. v0.13.1 clears state/notification/review data and hides workspace on 401/403; retry remains outside workspace. No real identity/DB calls. Green pending.
- Figma read-back: 37 screen frames (11 per device plus four illustrative states), 3 component sets/12 variants nonoverlapping, 304 stored valid navigation actions, six flow starts, zero screen overlaps and zero visible descendant overflow. Tablet calculator screenshot checked. No actual player playback; full interactive states and complete component inventory remain partial.

### 2026-12-05 — v0.13.1 merge verification
- Exact-head CI 47359084059 at 9baa3e76fc4a94e1c6df299ca03663d333000daf: 98/98 unit/API tests and 6/6 browser tests, including authenticated account session-expiry regression, PostgreSQL, locked install, deterministic 51-file build and packaging all passed. PR #17 squash-merged at a54a51e6488fea832488d3082ae59ef13fc88759. Read-back confirms main package version 0.13.1. Audited PRs #1–17: 16 merged, #3 closed without merge (superseded), zero open PRs. Preview artifact 15853936202 from passing PR head expires 2026-12-11. Post-merge main CI 47466066534 passed both jobs. Live identity and manual screen-reader/hosted testing remain pending. No deployment, paid resources, live migration or price changes.

### 2026-12-05 — admin privacy and Websurfer evidence
- Test-first contracts: deny cross-site admin writes, parse only consistent positive Websurfer activation totals, clear private queue/form data on moderation access denial and retry via fresh session. CI pending. Websurfer retrieved page contains zero placeholders and contradictory values; no retail data imported. No live changes.

- Red CI 47467399366: 99/101 unit tests, Websurfer unsupported and cross-site admin draft accepted (201). Temporarily continue the core step ONLY on this unmerged red-test branch to observe the browser failure. Restore mandatory gates before any merge.

- Red browser CI 47467492216: moderation 403 left workspace visible (timeout); existing browser tests passed, PostgreSQL passed. v0.14: shared admin request handling clears both queues, identity and unsent forms on 401/403, rejects stale request generations, offers retry; explicit cross-site admin writes rejected. Added seventh offline Websurfer adapter, rejects zero/mismatched totals, no price import. Restored mandatory core test gate. Reconciled duplicate v0.13.1 log, README and source docs. Figma added Form field and Feedback sets, eight new variants (20 total across five sets); further visual/state audit pending. CI pending; no live resource changes.

### 2026-12-05 — v0.14 verified merge and design evidence
- Exact-head CI 47467777898 at 2318eb8ace51b81b150234b314209941f611d70b: 101/101 unit/API, 7/7 browser (including administrator session-loss cleanup and axe), PostgreSQL, locked install, deterministic 51-file build and memory guard passed. PR #18 squash-merged at f279d327114a1139ff4bece416c598e66c44031e; main version 0.14.0 verified. No open PRs at read-back. Release artifact 15910505786 expires 2026-12-12 02:29:55 UTC. Post-merge CI separate.
- Figma: Form field and Feedback component sets (8 new variants) and two connected illustrative admin states (invalid draft and access denied). Read-back: 39 frames, 5 component sets / 20 variants, 308 valid stored navigation actions, no screen overlap, descendant overflow or invalid target. Inspected new invalid-draft screenshot. Full player playback, manual screen-reader testing and complete state/component coverage remain open; do not infer them from structure.
- Seven offline extraction formats. No fresh price, licence-status or exact-address claim; 24 archived source approvals still disabled, no reviewed baselines, no live migrations, hosting changes or paid resources. See docs/source-review-2026-12-05.md. Runtime identity, full security assessment and launch gates remain pending.

### 2026-12-05 — v0.15 visual redesign
- Owner rejected previous visual quality. Audited existing discovery Figma screenshot and code. Redesigned core discovery layout, native utility navigation, research summary, filter rail, grouped price/evidence card anatomy, comparison tray and secondary-page style foundations; eliminated competing inline stylesheet. Existing feature IDs, data, security, noindex and provider uncertainty retained. No external assets/dependencies or live changes. v0.15 exact-head CI pending; Figma alignment tracked separately. See docs/redesign-v015.md.

- Initial redesign CI 47468584399 passed 101 unit/API, 7 browser, PostgreSQL and reproducible build. Figma discovery reflow revealed excessive mobile filter height; added native responsive advanced-filter disclosure with always-visible provider search, three-engine behavior assertions and public archive viewport screenshot capture. New exact-head checks pending; no deployment or data changes.

- CI 47469059570: 101/101 unit/API and PostgreSQL passed; WebKit responsive disclosure assertion ran before async media-query change delivery (6/7 browser tests passed). Corrected test to wait for observable state without sleeps, kept catalog status visible outside disclosure, compacted mobile header/hero/summary, added viewport image chunks and mobile verified-catalog failure visibility assertion. Figma all 33 responsive headers retokenized/reflowed, connected mobile filter expanded state (40 total frames), 319 stored links, six starting points, no invalid target/overlap/descendant overflow after correction. Actual player playback not tested. Exact new head CI pending.

### 2026-12-05 — v0.15 verified redesign merge
- Exact-head CI 47469446877 at 5d67f189d4d2ac718cf7fe7129c24df4e5828a69 passed 101/101 unit/API and 7/7 browser tests (Chromium, Firefox, WebKit; authenticated and axe regressions), PostgreSQL integration, locked install, deterministic 51-file build and memory guard. PR #19 squash-merged at 250f7014375a47175dd03ae184d4fa1284de2a38. Read-back main v0.15.0, no open PRs. Preview artifact 15910424671 expires 2026-12-12 02:47:31 UTC. Separate post-merge CI not yet confirmed.
- Visual review: inspected current browser desktop introduction/upper catalog, mobile introduction and mobile catalog including collapsed filters and explicit archived term price. Desktop results-only image was incomplete in log retrieval; do not claim all routes visually reviewed. Discovery layout, plan cards, navigation and shared CSS foundations changed; secondary screens received foundation/header refresh rather than full individual workflow redesign.
- Figma: 33 existing responsive screens retain their IDs and now use updated header and color foundations; discovery redesigned in desktop/tablet/mobile, compact mobile hero and connected expanded-filter example, shared offer-card payment hierarchy. 40 total frames (33 responsive, 7 example states), 319 stored valid navigation connections, six starting points, 20 variants across five sets, no overlap/overflow/invalid target in structural audit. Actual player playback and complete screen-by-screen fidelity/visual acceptance not performed. No private file links committed.
- No new dependencies, paid assets, live hosting, migrations, provider-source approvals, prices or coverage claims. Research remains historical. Remaining data, accessibility, prototype and launch gates unchanged. Full Product Design Work-mode flow unavailable in this chat; code/design redesign performed through applicable existing-project, UI and Figma workflows without paid generation.

### 2026-12-05 — v0.16 search-first redesign (owner rejected generic card/hero treatment)
- Remove promotional hero, statistic panels, uppercase section labels and uniform pricing cards. Compact title, inline research counts and warning, full-width search/filter toolbar, aligned offer rows, separate monthly and term amounts, visible customer eligibility and expandable evidence notes. Mobile uses stacked row layout; 12-result pagination preserves selection across pages and resets on filters. No new dependencies or data/hosting changes. Added three-engine pagination/selection regression and compact viewport screenshots. Exact-head CI pending. Figma v0.15 remains prior design until v0.16 visual acceptance; no claim of sync.

### 2026-12-05 — v0.16 resumed visual and release audit
- PR #20 exact head 490483c987d0c90f4d6d0b9167ea27a1c90fda9e: CI 47470683744 passed 101/101 unit/API, 7/7 browser tests, PostgreSQL, locked build, memory guard and preview packaging; artifact 15910579645. Recovered actual Chromium mobile viewport; first offer starts around y=750, excessive header/filter height. Desktop log capture incomplete (13/14 chunks); Figma desktop review is not code-identical. Visual acceptance remains open.
- Changed design.css: compact mobile scrollable navigation, filters, notice and result toolbar; tablet filter rail; visually hidden semantic column labels retained for assistive technology. Added responsive first-offer position assertion and tablet screenshot capture in tests/browser/smoke.test.mjs. New exact-head CI not yet verified. No new dependencies.
- Expanded docs/cloudflare-release.md and docs/neon-setup.md with ordered owner acceptance/migration/security/performance gates and corrected runtime reader username. No deployment, migration, runtime credentials, paid resources or publication.
- Rechecked NTA licence register (https://nta.gov.np/license; opened cached page lists 102 Internet-with-email entries, not 102 confirmed active residential providers) and tariff index (https://nta.gov.np/content/approved-tarrif-list-of-isp); newer search snippets differ from opened cache. Vianet official VAT-inclusive plan listings appear in search index (https://www.vianet.com.np/plans-and-prices/ and https://www.vianet.com.np/plans-packages/) but direct retrieval failed; no new verified retail price, adapter or approved monitoring baseline. WorldLink official search snippets show VAT extra/FUP applicable (https://worldlink.com.np/internet-plans/residential-broadband); not a verified full tariff/fee schedule. Keep archive and source approvals unchanged. Complete source snapshots, eligibility, licence cancellation/renewal reconciliation, exact-address evidence and full accessibility/prototype checks remain open.
- Tightened browser regression to check keyboard selection focus retention and focus revealing the final mobile navigation link; reset scroll before first-offer position check. Confirmed migration 005_accounts.sql from CI workflow, corrected filename in owner checklist. New exact head still requires CI and visual review.

- Red exact-head CI 47472775109: PostgreSQL passed; Chromium mobile navigation focus did not reliably reveal final link. Added explicit nearest-edge scroll on mobile navigation focus in app.js and observable wait in browser regression. New CI pending; no merge or visual acceptance.
