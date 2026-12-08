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
