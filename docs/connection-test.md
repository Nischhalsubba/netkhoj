# Connection diagnostics — v0.7

- Disabled by default: Worker environment NETKHOJ_CONNECTION_TEST must explicitly equal enabled. Owner manages all hosting and environment settings. Do not enable on a public site without rate limits/abuse protection and quota review. Fixed endpoint limits are not a substitute for rate limiting.
- User consent required; per complete test three zero-body pings, 1 MiB random binary download and 256 KiB upload. Same-origin upload, bounded streaming reads, no redirects/query parameters, no cache, 45-second client timeout/cancel. No application persistence or external API. Direct requests can still consume infrastructure resources; keep disabled until protected.
- Results measure short transfers to the NetKhoj edge, not sustained line speed, international routing, jitter or ISP-wide quality. Small sample may understate high speeds. No fabricated values; incomplete runs clear results. Static-only hosting cannot run endpoints.
- Unit tests exercise handler and measurement math, browser smoke checks consent and unavailable state. Actual hosted throughput testing remains pending. No live load test or deployment conducted.

Additional loopback Chromium integration test covers the enabled path through the real handler. This tests the flow, not internet performance; see CI for results.
