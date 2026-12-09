'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
function prepareIndexNow(readiness,changedRoutes,key){
 assert.ok(readiness.indexingEnabled&&readiness.canonicalOrigin,'IndexNow is disabled on preview builds');
 assert.match(key,/^[a-zA-Z0-9-]{8,128}$/,'Invalid ownership key');assert.ok(Array.isArray(changedRoutes)&&changedRoutes.length>0&&changedRoutes.length<=10000);
 const origin=new URL(readiness.canonicalOrigin);assert.equal(origin.protocol,'https:');assert.equal(origin.origin,readiness.canonicalOrigin);
 const approved=new Set(readiness.reviewedRoutes),routes=[...new Set(changedRoutes)].sort();for(const r of routes)assert.ok(approved.has(r)&&r.startsWith('/')&&!r.includes('?')&&!r.includes('#'),'Unapproved canonical route: '+r);
 return {host:origin.hostname,key,keyLocation:origin.origin+'/'+key+'.txt',urlList:routes.map(r=>origin.origin+r)};
}
if(require.main===module){const [manifest,changedFile,outDir]=process.argv.slice(2);assert.ok(manifest&&changedFile&&outDir,'Usage: node scripts/prepare-indexnow.cjs dist/research/search-readiness.json changed-routes.json /private/local/output');const ready=JSON.parse(fs.readFileSync(manifest,'utf8')),changed=JSON.parse(fs.readFileSync(changedFile,'utf8')),key=process.env.NETKHOJ_INDEXNOW_KEY||'',payload=prepareIndexNow(ready,changed,key);const out=path.resolve(outDir),repo=path.resolve(__dirname,'..');assert.ok(out!==repo&&!out.startsWith(repo+path.sep),'Output must be outside the repository');fs.mkdirSync(out,{recursive:true,mode:0o700});fs.writeFileSync(path.join(out,key+'.txt'),key,{mode:0o600,flag:'wx'});fs.writeFileSync(path.join(out,'indexnow-request.json'),JSON.stringify(payload,null,2),{mode:0o600,flag:'wx'});console.log('Prepared '+payload.urlList.length+' changed canonical URLs. No submission made.')}
module.exports={prepareIndexNow};
