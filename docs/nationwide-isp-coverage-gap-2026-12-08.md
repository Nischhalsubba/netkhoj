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

## FY 2082/83 reconciliation
The detailed annual-report table records 19 relevant licence events and three legal-name amendments. Present-day licence validity is still unverified; identifiers and expiry dates are missing. The historical period-end count is 100 internet-with-email licences plus one rural internet licence, not a current roster. Source: https://nta.gov.np/uploads/contents/%E0%A4%A8%E0%A5%87%E0%A4%AA%E0%A4%BE%E0%A4%B2%20%E0%A4%A6%E0%A5%82%E0%A4%B0%E0%A4%B8%E0%A4%9E%E0%A5%8D%E0%A4%9A%E0%A4%BE%E0%A4%B0%20%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%BE%E0%A4%A7%E0%A4%BF%E0%A4%95%E0%A4%B0%E0%A4%A3%20%E0%A4%B5%E0%A4%BE%E0%A4%B0%E0%A5%8D%E0%A4%B7%E0%A4%BF%E0%A4%95%20%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%A4%E0%A4%BF%E0%A4%B5%E0%A5%87%E0%A4%A6%E0%A4%A8%20%E0%A5%A8%E0%A5%A6%E0%A5%AE%E0%A5%A9_%E0%A4%B8%E0%A5%8D%E0%A4%B5%E0%A5%80%E0%A4%95%E0%A5%83%E0%A4%A4.pdf#page=22. Indexed text inspected; page-image extraction unavailable. See `research/isp-evidence.json` for structured evidence and conflicts.

## Legal-name directory integration
The existing 103-name English NTA register was found in `docs/licence-reconciliation.json`; its count agrees with the recent English indexed regulator directory, whereas an older Nepali snapshot contains 102. The separate Rural ISP entry (Everest Link Pvt. Ltd., Rural Internet-09, 2015-01-27) makes 104 listings in the public regulator section, with 24 linked archived brand profiles and 80 unlinked names. Infocom licence Fi. Ja. 1-09 expired on 2081/03/14 BS per the official notice (2081/04/27 BS): https://www.nta.gov.np/content/i-iil-a-b-a. This is licence-specific, not a current corporate determination. No new comparable offers or inferred coverage; current validity and complete licence-number reconciliation remain open.

## Additional cancellation and newer price observations
Nine official cancellation notices are now represented (including the two previously partial leads); some effective dates and identifiers remain unavailable. The October/November 2026 notices confirm that listing counts cannot be treated as verified active-service counts. The newer indexed Sahaj tariff reports five one-month new connection amounts inclusive of TSC and VAT, effective 2083/06/19 BS, but the direct older page conflicts. These observations remain outside the current verified comparison catalog; full source and package breakdown verification is required. See the structured evidence and public research page.
