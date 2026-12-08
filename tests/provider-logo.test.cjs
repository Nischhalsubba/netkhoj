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
