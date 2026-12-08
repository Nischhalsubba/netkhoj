# Nationwide ISP coverage gap — 8 December 2026

## Current data
24 supported providers, 100 archived offers from 11 providers; 13 providers have unavailable pricing. 13 provider records have null coverage, although some have separate branch evidence in discovery.js. A regional match is an evidence lead, not a confirmed service address. City filtering excludes missing evidence from priced results; the new other-provider list makes this explicit.

## Official research sources
- NTA licence directory: https://www.nta.gov.np/license — reconcile Internet with Email and Rural ISP entries, expiry/renewal and cancellation notices; do not count network-only licensees as retail ISPs without evidence.
- NTA approved ISP tariffs: https://www.nta.gov.np/content/approved-tarrif-list-of-isp — approval does not establish current retail price or address availability.
- NTA bandwidth directory: https://www.nta.gov.np/knowyourbandwidth — provider candidates and source links, not current licence verification.

## Remaining scope
1. Record each licence number, legal name, aliases, status, source and verification date; resolve duplicates and expired/revoked status. 2. Map provider-reported area coverage and branch contacts separately, including all provinces/districts and documented localities. 3. Collect retail packages, terms, tax, installation, renewals and FUP; unavailable values remain NA. 4. Reconcile source-backed records to catalog and publish only verified current offers through existing review process. Do not assume nationwide availability or insert candidate names as confirmed active providers. No production data altered during this checkpoint.

## Implemented checkpoint
- Postal directory rows: 7 provinces, 77 districts, 753 unique local postal codes. 457 exact English-name matches; other local names retain Nepali. Official count checked; the English source contains a duplicate and is not the authority for geographic identity.
- Partial licence evidence: 13 records, two cancellation-notice leads. Active/expired/cancelled status reconciliation remains incomplete; do not treat listing as proof of current validity.
- Four coverage/policy evidence observations and 28 price observations stored separately from comparison (24 tax/validity unknown and four expired); installation, renewal, eligibility and FUP thresholds not universally verified.
- Public /research.html and expanded Carbon location options integrated. Existing archive unchanged; final live deployment and new screenshot results pending.
