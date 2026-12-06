# NetKhoj v0.17 preview acceptance

Status: candidate only, not approved. Owner approval is required before merge. No deployment or live migrations.

## Evidence and scope

- Figma archive/property checks are design evidence, not application runtime tests.
- The browser suite generates full-page PNGs at 1280, 768 and 390 CSS px for each built HTML route and selected comparison states; manifest records dimensions and SHA-256. Review images at 100%. Repeat-render hash checks test stability, not pixel parity with Figma. No approved Figma pixel baseline exists.
- Coverage: use area names only. Do not collect ward/street data without an exact-address lookup. Calculator includes monthly nonrefundable cost only when duration and confirmed fees are known. Retain annual renewal projection separately. Saved snapshots retain four-offer account contract.
- Fixture authentication, moderation and deletion tests use isolated local HTTP interception, not real identities or data. No hosted access verification.

## Branding rights

All 24 providers remain neutral initials in code. Public artwork is not permission. On 2026-12-06 rechecked Nepal Telecom notice (https://www.ntc.net.np/post/important-notice-about-logo: prior written consent requested), Vianet asset page (https://www.vianet.com.np/logos/: assets, permission not confirmed) and WorldLink official blog (https://worldlink.com.np/blogs/: identity lead, permission not confirmed). Other provider source URLs in data.json are contact leads, not verified logo sources.

Obtain current official SVG/PNG, source, applicable explicit terms or written consent, brand version/date and attribution requirements from each provider. Keep evidence privately. No outreach sent.

Suggested request: "We are developing NetKhoj, an independent Nepal ISP comparison service. May we display your current official logo solely to identify your company in our provider directory and comparison UI, without suggesting affiliation or endorsement? Please share approved artwork and applicable usage guidelines or written consent."

## Owner review gates

- Review current preview artifact and exact-head CI. Compare every rendered screen, state and responsive scroll region against current Figma.
- Keyboard-only Tab/Shift+Tab, Enter/Space, Escape, visible focus, selection/removal focus, error recovery and return paths.
- With NVDA/Firefox and VoiceOver/Safari or TalkBack/Chrome, verify landmarks, heading hierarchy, control names/state, live announcements, table row/column association, required fields and validation. Record actual results; axe is not screen-reader testing.
- Verify real owner-managed authenticated preview, account consent/sync/alerts/review and admin draft/review/moderation using authorized test records.
- Obtain logo evidence or explicitly accept neutral marks for preview.
- Owner explicitly approves exact commit before merge; deployment is a separate decision.

No owner acceptance has been granted.
