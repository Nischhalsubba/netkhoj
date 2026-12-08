const {test}=require('node:test');const assert=require('node:assert/strict');
const parse=async text=>(await import('../scripts/vianet-candidates.mjs')).vianetRows(text.split('\n'));
const fixture=`All prices listed below are including 13% VAT.
 | Renewal Rate
 | Pro WiFi 6 | Ultra WiFi 6 | Ultra Max WiFi 6
 | 250 Mbps | 400 Mbps | 600 Mbps
3 Months | Rs 3,000 | Rs 4,000 | Rs 5,000
12 Months | Rs 10,000 | Rs 14,000 | Rs 20,000
 | Priority Serve | Priority Serve | Priority Serve
 | New Installation Rates
 | Pro WiFi 6 | Ultra WiFi 6 | Ultra Max WiFi 6
 | 250 Mbps | 400 Mbps | 600 Mbps
3 Months | Rs 4,565 | Rs 5,565 | Rs 6,565
12 Months | Rs 11,565 | Rs 15,565 | Rs 21,565
One-Time-Activation charge of Rs. 565 and Rs. 1,000 deposit for WiFi 6 ONU installation is included in the charges above.
Add-On Services
Terms & Conditions
1. All prices listed above are including 13% VAT.
4. Above mentioned plans are for residential purpose only.
5. All internet package prices listed above are inclusive of Telecommunication Service Charge, Basic Support Service charge and Port and Infrastructure charge.`;
test('Vianet explicit renewal and new tariff rows retain separate eligibility and unknown checkout basis',async()=>{const rows=await parse(fixture);assert.equal(rows.length,12);assert.deepEqual(rows.filter(r=>r.speed===250&&r.months===3).map(r=>[r.amount,r.eligibility,r.taxBasis,r.basis]),[[3000,'renewal','tax inclusive','subscription'],[4565,'new','tax inclusive',null]]);assert.ok(rows.every(r=>r.provider==='Vianet'&&r.evidenceLine>0));});
test('Vianet fails closed on missing or contradictory tax, residential, fee, speed or term evidence',async()=>{for(const s of [fixture.replace('All prices listed below are including 13% VAT.','Prices'),fixture.replace('for residential purpose only','for businesses'),fixture.replace('Rs. 1,000 deposit','deposit unknown'),fixture.replace('Rs 4,565','Rs 4,566'),fixture.replace('12 Months | Rs 10,000','6 Months | Rs 10,000'),fixture.replace(' | 250 Mbps | 400 Mbps | 600 Mbps\n3 Months | Rs 4,565',' | 400 Mbps | 250 Mbps | 600 Mbps\n3 Months | Rs 4,565'),fixture.replace('3 Months | Rs 3,000 | Rs 4,000 | Rs 5,000','3 Months | Rs 3,000 | Rs 4,000 | Rs 5,000\n3 Months | Rs 3,000 | Rs 4,000 | Rs 5,000')])assert.deepEqual(await parse(s),[]);});

test('Vianet dispatcher keeps evidence fingerprints and candidates unpublished, denies other URL variants',async()=>{const {extractCandidates}=await import('../scripts/extract-candidates.mjs');const url='https://www.vianet.com.np/vianetwifi6/';const observedAt='2026-12-08T03:30:00Z';const r=extractCandidates({url,text:fixture,observedAt});assert.equal(r.status,'review-required');assert.equal(r.candidates.length,12);assert.ok(r.candidates.every(x=>x.status==='candidate'&&!x.published&&x.verifiedAt===null&&x.source===url&&x.observedAt===observedAt&&x.evidenceHash===r.contentHash));assert.match(r.contentHash,/^[a-f0-9]{64}$/);for(const u of [url+'?promo=1','https://vianet.com.np/vianetwifi6/','https://www.vianet.com.np.evil.test/vianetwifi6/'])assert.equal(extractCandidates({url:u,text:fixture,observedAt}).status,'unsupported-source');});
