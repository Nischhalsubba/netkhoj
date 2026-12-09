# Nationwide provider evidence follow-up — 9 December 2026

## Scope and results

- NTA indexed licensing directory reports 103 Internet with Email and one Rural ISP. Existing repository roster contains 104 rows. This is a reconciled inventory, not a new independent per-license validity certification. 28 entries explicitly map to catalog profiles; all other rows retain NA service, pricing and expiry.
- Complete structural coverage: 104 roster entries × 77 districts = 8008 combinations. Build generates a flat JSON matrix from the existing district evidence engine. Unknown records remain unknown; branches are not household service coverage. The full matrix has not been rendered or counted after build because no manual checks were requested.
- Added 10 provider profiles, 14 area/branch records, 23 published reference price observations, 27 withheld price observations. Existing EastLink nine older observations remain in regional-provider-intake; not duplicated as current plans. GRS Link published new-connection totals retain subscription, rental, drop-wire, refundable deposit, sharing ratio, upload speed and tax evidence. BBN yearly offers include router/wire claims, taxes and separate fees unknown. New published references: 20 GRS Link, 3 BBN. No checkout-verified records.
- Coverage additions: Everest Link Solukhumbu, Janaki Net Link Dhanusha, Bizz Net five named district service leads. GRS Link, BBN, EastLink, Nimble, Kisan, Sahaj and Dolphin are branch-only pending explicit service area evidence. No inference from corporate address or aggregate national claims.
- Kisan ownership/share terms and Sahaj price tab eligibility ambiguity remain withheld. Nimble, Dolphin and Janaki provider sites indexed but not directly accessible. NTA latest Kartik report listed 4 Dec 2026, primary subscriber table not retrieved; dated September metric snapshot unchanged. Regulator cancellation notice text could not be fully retrieved; no new current validity/expiry claim.

## Sources
- GRS Link: https://grslink.com.np/ ; coverage/contact: https://grslink.com.np/contact.html?plan=50mbps
- Broad Band Nepal: https://broadbandnepal.com.np/ ; coverage/contact: https://broadbandnepal.com.np/?teams=butwal-branch
- Everest Link: https://everestlink.com.np/services/wireless-internet.html ; coverage/contact: https://everestlink.com.np/about-us.html
- EastLink: https://eastlink.net.np/residential-plan/ ; coverage/contact: https://eastlink.net.np/
- Janaki Net Link: https://janaki.net.np/ ; coverage/contact: https://janaki.net.np/
- Nimble Network: https://nimble.net.np/ ; coverage/contact: https://nta.gov.np/license
- Kisan Net: https://kisan.net.np/internet ; coverage/contact: https://kisan.net.np/
- Sahaj Network: https://sahaj.com.np/ ; coverage/contact: https://sahaj.com.np/contact.html
- Dolphin Net: https://www.dolphinnet.com.np/ ; coverage/contact: https://www.dolphinnet.com.np/contact
- Bizz Net: https://www.zishannetwork.com.np/ ; coverage/contact: https://www.zishannetwork.com.np/
- NTA: https://nta.gov.np/license ; https://nta.gov.np/mispdf
- BBN three named branches: https://broadbandnepal.com.np/?teams=butwal-branch ; https://broadbandnepal.com.np/?teams=manigram-branch ; https://broadbandnepal.com.np/?teams=bhairahawa-branch
- EastLink FUP: https://eastlink.net.np/fair-usages-policy/

## Limits and next steps
Public source results are not exhaustive: cached/indexed source dates differ, several sites have inaccessible or dynamic tables, individual licence renewal dates and household service maps unavailable. Remaining actual provider-by-provider internet research, independent exact current retail confirmations, complete price and fee extraction, and source-backed performance metrics are not complete. Do not equate an 8,008-row audit matrix with complete verified coverage. No manual tests, build, CI waiting or deployment performed by explicit owner instruction. No paid resources or migrations. Older browser tests may still assert obsolete counts or retired municipality UI.