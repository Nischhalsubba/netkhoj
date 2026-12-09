# National ISP popularity sorting — 2026-12-09

Scope: extend existing official Carbon Web Components select and pure core comparison logic. Retain alphabetical default, filters, plan choices, URL state and selected packages. National subscriptions and market share use the same NTA snapshot and can be sorted in either direction. Missing providers are NA, never zero. Unpriced providers stay in their separate section. National metric sorting takes precedence over package grouping. Choosing grouping resets national sort.

Evidence: [NTA Telecommunication Indicators, Table 2.5, page 11](https://nta.gov.np/uploads/contents/MIS_Ashoj_2083.pdf#page=11), explicitly based on end September 2026, 20 named providers plus aggregate Other, national fixed broadband (fiber, ADSL/cable, wireless). Counts are connections, not unique people. Source text retrieved 9 Dec 2026; PDF screenshot could not be retrieved. A newer Kartik report is listed on [NTA MIS](https://nta.gov.np/mispdf) but primary table could not be retrieved in this session; no latest-data claim. Market share is the reported rounded value, not an inferred value. Explicit exact catalog aliases mapped in core.js; other providers stay NA.

Implementation plan / status:
- [x] Inspect existing sorting, UI and catalog names.
- [x] Demonstrate old behavior fails national sort expectation.
- [x] Add source-backed snapshot and comparator in core.js.
- [x] Extend official Carbon select, show dated metric and link, preserve existing controls.
- [x] Add node tests for both directions, grouping, filtering, unknowns and URL round-trip.
- [ ] Verify full Node/Playwright CI and responsive accessibility before merge.
- [ ] Retrieve current primary NTA report, add dated prior observations and update snapshot via reviewed ingestion.
- [ ] Separate verified district/local coverage counts, growth, renewal/install totals and comparable performance/reviews; do not infer these from subscriber count. Add historical provider analytics when comparable time series exists.

No deployment, paid provisioning or live migrations. No composite best-ISP score.
