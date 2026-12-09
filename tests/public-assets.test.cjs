const test=require('node:test'),assert=require('node:assert/strict');
const {expectedPublicFiles,verifyPublicFiles}=require('../scripts/verify-public-assets.cjs');
test('public allowlist requires named provider and district routes, approved logos and fixed files',()=>{
 const expected=expectedPublicFiles([{name:'Example ISP'}],['Morang'],['/assets/logos/example-isp.png']);
 for(const file of ['providers/example-isp/index.html','districts/morang/index.html','assets/logos/example-isp.png','index.html','carbon-components.js','offline/sw.js','research/nationwide-roster-audit-2026-12-09.json'])assert.ok(expected.includes(file),file);
 assert.doesNotThrow(()=>verifyPublicFiles([...expected].reverse(),expected));
 assert.throws(()=>verifyPublicFiles(expected.filter(x=>x!=='districts/morang/index.html'),expected),/inventory differs/);
 assert.throws(()=>verifyPublicFiles([...expected,'server/worker.mjs'],expected),/inventory differs/);
 assert.throws(()=>verifyPublicFiles([...expected.filter(x=>x!=='index.html'),'db/private.sql'],expected),/inventory differs/);
 assert.throws(()=>expectedPublicFiles([{name:'Example ISP'},{name:'example-isp'}],[]),/Duplicate route slug/);
 assert.throws(()=>expectedPublicFiles([],[],['/assets/logos/../secret.png']),/Invalid logo path/);
});
