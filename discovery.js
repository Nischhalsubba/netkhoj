(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NetKhojDiscovery=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
 const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 function coverageLeads(providers,area){
  const query=norm(area),rank={'area-lead':0,'general-lead':1,'unknown':2,'no-recorded-match':3};
  return providers.map(p=>{const c=norm(p.coverage);let status='unknown';if(c){const areas=c.split(/[,;]+/).map(norm);status=query&&areas.includes(query)?'area-lead':areas.some(a=>a==='nationwide'||a==='eastern nepal'||a==='kathmandu region')?'general-lead':query?'no-recorded-match':'general-lead'}return {...p,status}}).sort((a,b)=>rank[a.status]-rank[b.status]||a.name.localeCompare(b.name));
 }
 function addressEvidence(e,now=new Date().toISOString()){
  const none={status:'unconfirmed'};
  if(!e||typeof e.provider!=='string'||!e.provider.trim()||e.scope!=='exact-address'||e.method!=='provider-confirmation'||!['available','unavailable'].includes(e.status))return none;
  const observed=Date.parse(e.observedAt),expires=Date.parse(e.expiresAt),current=Date.parse(now);
  if(![observed,expires,current].every(Number.isFinite)||observed>current||expires<=current||expires<=observed||expires-observed>7*86400000)return none;
  try{const u=new URL(e.source);if(u.protocol!=='https:'||u.username||u.password)return none}catch{return none}
  return {status:e.status==='available'?'provider-reported-available':'provider-reported-unavailable',provider:e.provider,observedAt:e.observedAt,expiresAt:e.expiresAt};
 }
 return {coverageLeads,slug,addressEvidence};
});
