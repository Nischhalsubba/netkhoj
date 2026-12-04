# NetKhoj repository instructions

1. At the beginning of every session read memory.md, README.md, and relevant code; inspect git status and recent commits. Use the repository as canonical state.
2. For every change to code, tests, data, configuration, migrations or infrastructure, update memory.md in the same commit/PR. Add a dated changelog entry, changed files, rationale, actual verification results, blockers and next steps. Update the current-state and backlog sections as needed. Never mark untested work complete.
3. Run relevant tests before reporting completion; for the current MVP run node --test tests/*.cjs. Check the memory guard with bash scripts/check-memory.sh BASE HEAD. If CI is available, keep it green. Do not fabricate evidence.
4. Never put credentials, private workspace URLs, personal details or private research in the public repository. Never commit .env or service role keys.
5. Keep archive data labelled, missing prices null, verified prices distinct from estimates/regulatory tariffs, new versus renewal and coverage uncertainty explicit. Do not publish archived prices as current.
6. Avoid destructive changes, force pushes, paid provisioning or changes to unrelated projects. Preserve user work and report blockers. Prefer small reviewable commits.

7. Cloudflare is the selected manual hosting destination. Do not provision, modify or deploy hosting resources on the owner's behalf unless explicitly requested. Ignore legacy Vercel configuration and continue development without waiting for Vercel. Keep Neon Free and never expose runtime credentials in browser assets.
