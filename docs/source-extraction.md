# Offline source-specific candidate extraction

The extractor accepts a locally obtained, permitted plain-text snapshot (not raw HTML) with table cells separated by pipes and card labels on separate lines. It does not fetch the internet, run JavaScript from provider pages, write to Neon or publish prices. Existing source-monitor approval remains unchanged.

Supported sources:
- Nepal Telecom FTTH tariff: regular Internet + Telephone table with explicit monthly, quarterly and annual columns. Other variants (TV, existing-voice special, multi-year, business) are intentionally excluded. Tax and eligibility remain unresolved; amounts are subscription only.
- CGNet Wi-Fi 6: Internet and Internet + IPTV cards with explicit new-user, VAT-inclusive, speed, term and total-price context. Exact checkout fee basis remains unresolved.
- WorldLink residential standard listing: explicitly VAT-excluded subscription candidates, with unknown customer eligibility and no checkout gross-up. Other variants and sources remain unsupported.

The official page structures were inspected on 2026-12-04 using retrieved copies crawled approximately three months earlier. This is NOT fresh tariff verification or a live DOM integration. Tests contain synthetic prices. A changed or ambiguous format yields no candidates rather than guessed prices. 

Run:
```sh
npm run extract -- https://www.ntc.net.np/tariff/ftth-tariff /path/to/permitted-snapshot.txt 2026-12-04T09:00:00Z
```
The date above is an example; supply the actual observation timestamp. Output is an ignored local JSON file in monitor-output/. Each candidate contains source URL, observation time, input fingerprint, line number and unpublished status. It is not an accepted admin publication payload. Independently review the original source, current price, term, plan variant, eligibility, tax, fees, expiry, and any restrictions before entering a reviewed offer in the existing admin workflow. Never publish directly from extraction output. Do not commit raw provider snapshots or private records. No automated fetch or schedule added.

Remaining: obtain fresh permitted snapshots, validate adapters against actual current layout, extend to more providers, review and publish only verified evidence. Historical archive remains unchanged.

CGNet Internet + TV is also recognized as the IPTV bundle; actual source snapshots remain subject to format validation.

WiFi Nepal: parse only its exact /plan/ listing from permitted text. Explicit renewal label and VAT note are required; first amount remains eligibility/basis unspecified, and bonus cards do not produce a first-payment candidate without clear billing duration/tax evidence. Cached official copy differs materially from archive; no price published or checkout verified.

SajiloNet homepage: repeated-speed standard cards with explicit month/quarter/half-year/year billing; retain unknown eligibility, VAT and fee basis when the active tab is not explicit. IPTV is a separate variant. NepaLink residential plans: annual FiberHome named cards under explicit 13% VAT exclusion; exclude recommendations and separate fee table. Neither adapter verifies checkout or publication eligibility. Six offline formats now supported.

Websurfer: accept only explicit positive internally consistent net-only activation totals in the home package listing, with a TSC/VAT-inclusive amount, matching current amount, matching speed and duration, and explicit total. Zero placeholders and inconsistent cards emit no candidate. Customer eligibility remains unspecified. Seven formats supported; no live tariffs verified.

Classic Tech: eighth candidate-only format. Two inspected 12-month residential detail routes (125 and 200 Mbps) support a separately labelled advertised monthly rate, explicit VAT exclusion and unknown term payment/checkout basis. A zero checkout placeholder is not a quote. Do not multiply the advertised rate into a verified term amount, infer renewal eligibility or publish a price. Candidate `amount` stays null and `advertisedMonthlyRate` is separate. Reject mismatched plan identity, duplicate fields, missing VAT note, invalid rate or unrecognized URLs. Source structures were retrieved from cached copies; synthetic tests only. No monitoring approval or new data import.

Vianet WiFi 6: ninth candidate-only adapter for https://www.vianet.com.np/vianetwifi6/ (exact URL). Requires explicit 13% VAT and TSC/residential context, aligned renewal and new-installation tariff tables, exact inspected 250/400/600 Mbps variants and 3/12 month terms, and consistent activation/deposit difference. Renewal is subscription; new installation advertised amount retains unknown final checkout basis because optional add-ons and availability are unconfirmed. No polling, publication, current-price verification or archive changes. The source format was inspected in a cached official copy on 2026-12-08; parser fixture uses synthetic amounts. A changed or ambiguous layout yields no candidates.

## Additional candidate sources (December 8)
- Broadlink: exact Broad FiberHome URL; explicit residential TSC/VAT notes, separate 1/3/12-month advertised and labelled annual renewal prices. Non-renewal checkout/eligibility remains unknown.
- Alisha Link: exact homepage annual cards; explicitly VAT-excluded, published free installation/router and no-deposit context, FUP note. Eligibility and exact checkout remain unknown.
- Fiberworld: exact home-internet URL; known named cards, speeds, annual amount and all-tax note. Unknown fees and eligibility remain unknown.
- Pokhara Internet: exact resident URL; explicit starting-from annual price, repeated speed and VAT/TSC context. `amount` is null; `advertisedMinimumTermPayment` is a separate lower-bound advertisement and not a final subscription payment.
- Konnect Nepal: exact home-plans URL; per-month advertised price, no commitment or tax/fee/eligibility confirmation. `months=1` means displayed billing unit only; `basis` and `taxBasis` remain null. Very old retrieved copy; do not use as a live offer.
All five parsers reject unknown source routes, incomplete/contradictory evidence and duplicate identity. Fixtures are synthetic; cached official source structure was inspected, not freshly verified. No automatic fetch, publication, price normalization or data change. See provider-evidence-2026-12-08.md. 

- Firstlink: exact homepage, two annual residential cards; business offers excluded. Tax and checkout basis unknown.
- TechMinds: exact 100 Mbps one-month residential route; repeated title, speed, duration and internet charge must agree. Tax unknown in opened copy; setup and customer eligibility not inferred.
- Next Geekers: exact plans URL, monthly and annual explicitly labelled residential cards only, excluding TSC and VAT; annual rate must equal ten monthly payments, no inferred quarterly/half-year amounts. Separate matrix is evidence only.
- Arrownet: exact Home Ultra 155 Mbps detail route; explicit VAT-labelled 1/3/12-month subscription rates and selected-term repetition checked. TSC and final setup costs not established.
- iZone: exact package enquiry URL; only four annual labelled package options, matching default selection. No form values or customer information processed, no submission, tax and checkout unknown.
- Chitrawan Unique Net: exact homepage, two annual internet blocks with separate NETTV charge, explicit speed/term/FUP/installation context. Tax and renewal unknown.
- DishHome: exact 300 Mbps detail route, explicit 6-month VAT-excluded subtotal, component sum must agree, no inferred VAT on deposits or final checkout.

Twenty-one provider formats in total (nine previous, twelve additional). The latter five (Next Geekers, Arrownet, iZone, Chitrawan, DishHome) use official search-index excerpt structure because opened pages failed or were a JavaScript shell; these are conservative offline format prototypes, not tested against a fresh complete provider response. Synthetic fixtures validate parsing and rejection only. Three providers remain unsupported: Subisu, Everest Wireless, SmartLink. No live fetch, automated publication, monitoring approval or archive modifications.
