const {test}=require('node:test');
const assert=require('node:assert/strict');
const D=require('../discovery.js');
const allowed={'Vianet':'/assets/logos/vianet.png'};
test('approved local logo retains accessible neutral fallback',()=>{
 const html=D.providerMark('Vianet',allowed);
 assert.match(html,/class="provider-mark"/);
 assert.match(html,/aria-hidden="true"/);
 assert.match(html,/<img[^>]+src="\/assets\/logos\/vianet.png"[^>]+alt=""/);
 assert.match(html,/<span class="provider-initials">VIA<\/span>/);
});
test('unapproved or unsafe source falls back to neutral text',()=>{
 for(const url of ['https://example.org/a.png','/assets/logos/../a.png','/assets/logos/vianet.svg','/assets/logos/vianet.png?x=1','/assets/logos/other.png','/assets/logos/vianet.png" onerror="x']){
  const html=D.providerMark('Vianet',{'Vianet':url});assert.doesNotMatch(html,/<img/);assert.match(html,/VIA/);
 }
 assert.doesNotMatch(D.providerMark('Nepal Telecom',allowed),/<img/);
 assert.doesNotMatch(D.providerMark('<script>',{}),/<script>/);
});
test('directory and provider pages share logo renderer and do not add unauthorized images',async()=>{
 const {directoryPage,providerPage}=await import('../scripts/discovery.mjs');
 const data=require('../data.json');const p=data.providers.find(x=>x.name==='Vianet');
 const a=directoryPage(data.providers,data.offers,allowed),b=providerPage(p,[],allowed);
 for(const h of [a,b]){assert.match(h,/<img[^>]+src="\/assets\/logos\/vianet.png"/);assert.doesNotMatch(h,/src="\/assets\/logos\/nepal-telecom.png"/);}
});

test('build includes only locally reviewed, fingerprinted raster assets',()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
 const {approvedLogos}=require('../scripts/logo-assets.cjs');
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'netkhoj-logo-'));
 try{
  const rel='assets/logos/vianet.png',bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aR1sAAAAASUVORK5CYII=','base64');
  fs.mkdirSync(path.join(root,'assets/logos'),{recursive:true});fs.writeFileSync(path.join(root,rel),bytes);
  const row={provider:'Vianet',permissionStatus:'approved',publicMark:'official-logo',assetUrl:'https://example.org/official.png',evidenceUrl:'https://example.org/terms',permittedUses:['public-web-identification'],validUntil:null,localAsset:rel,assetSha256:crypto.createHash('sha256').update(bytes).digest('hex')};
  const map=r=>approvedLogos(root,{providers:[r]},[{name:'Vianet'}],'2026-12-08');
  assert.deepEqual(map(row),{'Vianet':'/assets/logos/vianet.png'});
  for(const patch of [{permissionStatus:'not-established'},{publicMark:'neutral-initials'},{permittedUses:['private-review']},{evidenceUrl:null},{localAsset:'../vianet.png'},{assetSha256:'0'.repeat(64)},{validUntil:'2026-12-07'}])assert.deepEqual(map({...row,...patch}),{});
  fs.unlinkSync(path.join(root,rel));assert.deepEqual(map(row),{});
 }finally{fs.rmSync(root,{recursive:true,force:true})}
});

test('owner-approved independent identification assets are packaged without implying provider permission',()=>{
 const path=require('node:path'),data=require('../data.json'),rights=require('../docs/logo-rights-register.json');
 const {approvedLogos}=require('../scripts/logo-assets.cjs');
 const logos=approvedLogos(path.resolve(__dirname,'..'),rights,data.providers,'2026-12-08');
 for(const name of ['Alisha Link','Broadlink','CGNet','Vianet','WiFi Nepal','WorldLink','DishHome','Classic Tech','Subisu','Websurfer','TechMinds','Arrownet','NepaLink']){
  assert.ok(logos[name],name+' actual local asset required');
  assert.match(D.providerMark(name,logos),/<img /);
 }
 assert.equal(logos['Nepal Telecom'],undefined);
});

test('owner authorization is not interchangeable with provider clearance, and withdrawal blocks rendering',()=>{
 const path=require('node:path'),data=require('../data.json'),rights=require('../docs/logo-rights-register.json');
 const {approvedLogos}=require('../scripts/logo-assets.cjs'),row=rights.providers.find(p=>p.provider==='Vianet');
 const map=r=>approvedLogos(path.resolve(__dirname,'..'),{providers:[r]},data.providers,'2026-12-08');
 assert.ok(map(row).Vianet);assert.equal(row.permissionStatus,'not-established');
 for(const patch of [{identificationAuthorization:'withdrawn'},{identificationAuthorization:'withheld-explicit-restriction'},{identificationAuthorization:null},{identificationUses:[]},{assetSha256:'0'.repeat(64)}])assert.deepEqual(map({...row,...patch}),{});
});
