# Manual accessibility acceptance (WCAG 2.2 AA)

Status: manual assistive-technology execution is not recorded. Automated axe, responsive screenshots, accessibility-tree snapshots and keyboard smoke tests do not establish full WCAG conformance.

Use the exact release candidate and record browser, OS, assistive-technology version, viewport, language, theme, route, action, expected result, actual announcement, focus target and evidence. Use NVDA with Firefox/Chrome on Windows, VoiceOver with Safari on macOS/iOS and TalkBack with Chrome on Android where available. Local fixture only for private account/community actions: never submit real user data or mutate a live account.

| Flow | Acceptance criterion |
|---|---|
| Header / skip link | Skip to content works; navigation, theme and language labels are announced; Escape closes side navigation and returns focus. |
| Filters | All labels, selected values and error/empty states announced; result changes understandable without excessive announcements. |
| Matching package and evidence modals | Keyboard reaches each action, dialog has accessible name, modal traps focus, Escape closes and restores trigger. |
| Comparison | Table cells announced with associated criteria/headers; scroll region reachable, scrollable and clearly named; winner/difference text does not depend on color. |
| Provider/district evidence | Heading order and source links make sense; unknown values and price scope understood. |
| Account/reviews/community | Required fields, consent and failures announced; private state clears on expiry; pending review/report never implied public. |
| English/Nepali | Language switching changes document language; original evidence and authored content retain appropriate language; native Nepali reviewer checks translation accuracy and mixed-script reading. |
| Reflow / zoom | 200% text zoom and 400% zoom at 1280px; 320px mobile; no controls obscured by fixed shell/tray; target sizes, focus appearance, forced-colors and reduced motion. |
| Social assets | Verify actual deployed PNG and favicon HTTP 200 MIME, metadata URLs and platform inspector crop; no public submission during preview. |

For each finding, link a reproducible observation, fix source and repeat exact test. Never waive an accessibility rule to achieve a pass. Automated CI evidence is separate from manual test evidence.
