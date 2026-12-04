(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NetKhojDiscovery=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
 const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 function coverageLeads(providers,area){
  const query=norm(area),rank={'area-lead':0,'general-lead':1,'unknown':2,'no-recorded-match':3};
  return providers.map(p=>{const c=norm(p.coverage);let status='unknown';if(c){const areas=c.split(/[,;]+/).map(norm);status=query&&areas.includes(query)?'area-lead':areas.some(a=>a==='nationwide'||a==='eastern nepal'||a==='kathmandu region')?'general-lead':query?'no-recorded-match':'general-lead'}return {...p,status}}).sort((a,b)=>rank[a.status]-rank[b.status]||a.name.localeCompare(b.name));
 }
 return {coverageLeads,slug};
});
