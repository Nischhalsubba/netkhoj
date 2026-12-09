const test=require('node:test'),assert=require('node:assert/strict'),r=require('../docs/licence-reconciliation.json'),d=require('../data.json');
test('regulator directory includes both licence categories without inventing active service or offers',async()=>{
 const {regulatorDirectory,directoryPage}=await import('../scripts/discovery.mjs');
 assert.equal(r.registerNames.length,r.registerReportedInternetWithEmail);
 assert.equal(new Set(r.registerNames.map(x=>x.name)).size,103);
 assert.equal(r.ruralRegisterNames.length,1);
 assert.equal(r.ruralRegisterNames[0].licenceNumber,'Rural Internet-09');
 assert.ok([...r.registerNames,...r.ruralRegisterNames].every(x=>x.activeResidentialVerified===false&&x.licenceValidityVerified===false));
 const matches=r.registerNames.filter(x=>x.archivedBrand).map(x=>x.archivedBrand);
 assert.equal(new Set(matches).size,24);
 assert.deepEqual([...matches].sort(),d.providers.map(p=>p.name).sort());
 const html=regulatorDirectory(r,d.providers);
 assert.equal((html.match(/<cds-table-row>/g)||[]).length,104);
 assert.equal((html.match(/NA — not verified/g)||[]).length,104);
 assert.equal((html.match(/Reported warning; resolution unverified/g)||[]).length,[...r.registerNames,...r.ruralRegisterNames].filter(x=>x.regulatoryWarning).length);
 assert.equal((html.match(/href="\/providers\/[^"]+\/"/g)||[]).length,24);
 assert.ok(html.includes('80 unlinked entries'));
 assert.ok(html.includes('role="region" tabindex="0"'));
 assert.ok(directoryPage(d.providers,d.offers,{},r).includes('id="regulatorDirectory"'));
 assert.equal(d.providers.length,24);assert.equal(d.offers.length,100);
});
test('expiry notice is licence-specific and stays outside catalog',()=>{
 const notice=r.historicalExpiryNotices[0];
 assert.equal(notice.licenceNumber,'Fi. Ja. 1-09');
 assert.equal(notice.expiryDateBS,'2081/03/14');
 assert.equal(notice.event,'expired');
 assert.equal(d.providers.some(p=>p.name==='Infocom Pvt. Ltd.'),false);
});

test('official cancellation evidence and newer quoted packages are rendered separately without promoting unverified offers',async()=>{
 const {additionalEvidence}=await import('../scripts/discovery.mjs'),e=require('../research/isp-evidence.json');
 assert.equal(e.cancellations.length,9);assert.equal(new Set(e.cancellations.map(x=>x.source)).size,9);
 assert.equal(e.cancellations.find(x=>x.brand==='Nepal Wireless').effectiveDate,'2081/11/19 BS');
 assert.equal(e.cancellations.find(x=>x.brand==='Dolfin Net Communication Pvt. Ltd.').license,'Fi. Ja. 1-166');
 assert.ok(e.cancellations.every(x=>x.currentValidity===null));
 assert.equal(e.newerPricingObservations.length,5);assert.ok(e.newerPricingObservations.every(x=>x.taxInclusive===true&&x.eligibility==='new'&&x.validUntil===null&&x.installation===null&&x.renewal===null&&x.fup===null));
 const html=additionalEvidence(e);assert.equal((html.match(/<cds-table-row>/g)||[]).length,14);assert.ok(html.includes('Not verified checkout quotations'));assert.ok(html.includes('6,620'));assert.equal(d.offers.length,100);
});

test('historical regulator numbers are distinct and never imply current validity',async()=>{const {historicalRegisterEvidence}=await import('../scripts/discovery.mjs'),e=require('../research/isp-evidence.json'),h=r.historicalNepaliSnapshot;assert.equal(h.rows.length,102);assert.equal(new Set(h.rows.map(x=>x.licenceNumber)).size,102);assert.ok(h.rows.every(x=>x.currentValidity===null&&x.expiryBS===null));assert.equal(h.rows.find(x=>x.legalName==='Sahaj Network Pvt. Ltd.').licenceNumber,'Fi. Ja. 1-185');assert.equal(r.historicalNameMatchCount,r.registerNames.filter(x=>x.historicalLicenceNumber).length);assert.ok(historicalRegisterEvidence(r,e).includes('Older NTA register'));});
test('published price and policy references preserve existing archive identity and unknown current validity',()=>{const e=require('../research/isp-evidence.json').providerTariffReferences;assert.equal(e.offers.filter(o=>o.months===null).length,18);assert.ok(e.offers.every(o=>o.currentValidity===null));assert.equal(d.offers.filter(o=>o.tariffEvidence).length,19);assert.ok(d.offers.every(o=>o.verified_at===null));assert.equal(d.offers.find(o=>o.id==='o001').tariffEvidence.fup,'50 GB/day, then 5 Mbps (published individual policy)');assert.equal(d.offers.length,100);});

test('reconciled NTA and retail evidence is separate, preserves scope, and never claims an address',async()=>{const e=require('../research/reconciled-tariffs-2026-12-08.json'),{reconciledTariffEvidence}=await import('../scripts/discovery.mjs');assert.equal(e.regulatoryTariffs.length,151);assert.equal(e.retailObservations.length,35);assert.ok(e.regulatoryTariffs.every(x=>x.currentRetailVerified===false&&x.sourceType==='regulator-approved'));assert.ok(e.retailObservations.every(x=>x.currentRetailVerified===false&&x.sourceType==='provider-advertised'));assert.equal(e.regulatoryTariffs.find(x=>x.legalName==='Subisu Ltd.'&&x.speedMbps===650).capGB,2000);assert.equal(e.regulatoryTariffs.find(x=>x.legalName==='Nepal Airlink Pvt. Ltd.'&&x.amountNpr===869.56).days,1);assert.equal(e.retailObservations.find(x=>x.brand==='CGNet'&&x.speedMbps===666&&x.months===12&&x.variant==='Internet only'&&x.eligibility==='new').amountNpr,23760);assert.equal(e.districtMatrix.districts.length,77);assert.equal(e.districtMatrix.legalNames.length,104);assert.equal(e.districtMatrix.positive[0].districts.length,77);assert.equal(e.districtMatrix.addressVerified,false);assert.ok(reconciledTariffEvidence(e).includes('District evidence layer'));assert.equal(d.offers.length,100);});

test('all 103 report listing numbers are present without assuming current validity',()=>{assert.equal(r.registerNames.length,103);assert.equal(new Set(r.registerNames.map(x=>x.reportedCurrentListingNumber)).size,103);assert.equal(r.registerNames.find(x=>x.name==='Himalayan Online Services Pvt. Ltd.').reportedCurrentListingNumber,'Fi. Ja. 1-194');assert.ok(r.registerNames.every(x=>x.currentExpiryBS===null&&x.licenceValidityVerified===false));});
test('published catalog contains distinct posted-price references, preserves provenance and is never verified',async()=>{const {publishedCatalog}=await import('../scripts/discovery.mjs'),e=require('../research/reconciled-tariffs-2026-12-08.json'),C=require('../core.js'),S=require('../saved.js'),p=publishedCatalog(e,d.providers);assert.equal(p.offers.length,180);assert.equal(new Set(p.offers.map(x=>x.id)).size,180);assert.ok(p.offers.every(x=>x.status==='published reference'&&x.verified_at===null&&x.basis==='posted price'));assert.equal(p.offers.filter(x=>x.sourceType==='research-report').length,23);assert.equal(C.decodeState('?mode=published&basis=posted+price').mode,'published');assert.equal(C.decodeState('?mode=published&basis=posted+price').basis,'posted price');assert.equal(C.filter(p.offers,{provider:'Vianet'}).length,15);assert.equal(S.createSaved({name:'Example',id:'test',now:'2026-12-08',mode:'published',offers:[p.offers[0]]}).mode,'published');assert.throws(()=>S.createSaved({name:'Example',id:'test',now:'2026-12-08',mode:'verified',offers:[p.offers[0]]}));assert.equal(d.offers.length,100);});

test('recovered ISP references reach comparison and exclude expired or disputed rows',async()=>{const {publishedCatalog}=await import('../scripts/discovery.mjs'),e=require('../research/reconciled-tariffs-2026-12-08.json'),p=publishedCatalog(e,d.providers);for(const [brand,n] of Object.entries({DishHome:6,'Classic Tech':5,Subisu:8,Websurfer:12,Fiberworld:4,Firstlink:20,'Pokhara Internet':4,'Chitrawan Unique Net':2,Arrownet:6,TechMinds:1}))assert.equal(p.offers.filter(x=>x.isp===brand).length,n);assert.ok(p.offers.some(o=>o.isp==='Classic Tech'&&o.speed===125&&o.months===12&&o.price===8616&&o.tariffEvidence.tax.includes('VAT excluded')));assert.ok(p.offers.some(o=>o.isp==='Firstlink'&&o.speed===150&&o.months===12&&o.price===9000&&o.variant.includes('IPTV')));assert.ok(p.offers.some(o=>o.isp==='TechMinds'&&o.price===1264.22&&o.tariffEvidence.setup!=='NA'));assert.ok(!p.offers.some(o=>o.isp==='Subisu'&&o.speed===650&&o.months===6));assert.ok(!p.offers.some(o=>o.isp==='DishHome'&&o.price===17894));assert.equal(e.retailRecovery.records.length,68);assert.equal(d.offers.length,100);});

test('additional named providers and source-specific prices are available in research catalog',async()=>{const {publishedCatalog}=await import('../scripts/discovery.mjs'),e=require('../research/reconciled-tariffs-2026-12-08.json'),p=publishedCatalog(e,d.providers);assert.equal(p.providers.length,27);assert.equal(p.offers.filter(x=>x.isp==='Namaste Net').length,18);assert.equal(p.offers.filter(x=>x.isp==='Virtual Network').length,28);assert.equal(p.offers.filter(x=>x.isp==='Swift Network & Communications').length,8);assert.ok(p.offers.every(x=>x.verified_at===null));assert.equal(d.offers.length,100);});


test('expanded regulator directory keeps all listings, mapped links and unverified warning statuses',async()=>{const {regulatorDirectory}=await import('../scripts/discovery.mjs'),a=require('../research/reconciled-tariffs-2026-12-08.json'),b=require('../research/district-refresh-2026-12-09.json'),audit=require('../research/nationwide-roster-audit-2026-12-09.json');const providers=[...new Map([...d.providers,...a.researchProviders,...b.additionalProviders].map(p=>[p.name,p])).values()];const html=regulatorDirectory(r,providers),mapped=audit.providers.filter(p=>p.brand).map(p=>p.brand);assert.equal((html.match(/<cds-table-row>/g)||[]).length,104);assert.equal((html.match(/NA — not verified/g)||[]).length,104);assert.equal((html.match(/Reported warning; resolution unverified/g)||[]).length,[...r.registerNames,...r.ruralRegisterNames].filter(x=>x.regulatoryWarning).length);assert.deepEqual([...new Set(mapped)].sort(),providers.map(p=>p.name).sort());assert.equal((html.match(/href="\/providers\/[^"]+\/"/g)||[]).length,mapped.length);assert.ok(html.includes((104-mapped.length)+' unlinked entries'));});
