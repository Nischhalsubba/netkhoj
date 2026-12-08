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

 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function providerMark(name,logos=globalThis.NetKhojLogoAssets||{}){
  const label=String(name??'').trim(),parts=label.split(/\s+/),initials=(parts.length>1?parts.map(x=>x[0]).join(''):label).slice(0,3).toUpperCase()||'?';
  const key=slug(label),asset=Object.hasOwn(logos||{},label)?logos[label]:null;
  const approved=key&&typeof asset==='string'&&['png','webp','jpg'].some(ext=>asset==='/assets/logos/'+key+'.'+ext);
  return '<span class="provider-mark" aria-hidden="true"><span class="provider-initials">'+escape(initials)+'</span>'+(approved?'<img src="'+asset+'" alt="" width="40" height="40" decoding="async">':'')+'</span>';
 }
 return {coverageLeads,slug,addressEvidence,providerMark};
});

/* Shared archive shortlist on generated provider catalog pages. No verified-mode writes. */
if(typeof document!=='undefined'&&document.getElementById('providerCatalog')){
 const catalog=document.getElementById('providerCatalog'),buttons=[...catalog.querySelectorAll('button[data-offer-id]')],tray=document.getElementById('providerTray'),status=document.getElementById('providerSelectionStatus'),key='netkhoj.selection.archive',valid=new Set((window.DATA?.offers||[]).map(o=>o.id));let selected=new Set();
 function restore(){try{const saved=JSON.parse(sessionStorage.getItem(key)||'[]');selected=new Set(Array.isArray(saved)?saved.filter(id=>valid.has(id)):[])}catch{selected=new Set()}}
 function render(){for(const b of buttons){const active=selected.has(b.dataset.offerId);b.setAttribute('aria-pressed',String(active));b.textContent=active?'Selected · remove':'Toggle compare'}tray.hidden=selected.size===0;status.textContent=selected.size+(selected.size===1?' package selected':' packages selected');const q=new URLSearchParams();if(selected.size)q.set('selected',[...selected].join(','));for(const [id,hash] of [['providerShortlist','shortlist'],['providerCompare','compare']])document.getElementById(id).href='/'+(q.size?'?'+q:'')+'#'+hash}
 function save(){try{sessionStorage.setItem(key,JSON.stringify([...selected]))}catch{}render()}
 for(const b of buttons)b.addEventListener('click',()=>{const id=b.dataset.offerId;if(!valid.has(id))return;if(selected.has(id))selected.delete(id);else selected.add(id);save()});
 document.getElementById('providerClear').addEventListener('click',()=>{selected.clear();save();(buttons[0]||catalog.querySelector('a'))?.focus()});
 const information=document.querySelector('.provider-information'),compact=matchMedia('(max-width:760px)');if(information){information.open=!compact.matches;compact.addEventListener('change',e=>{information.open=!e.matches})}
 restore();render();window.addEventListener('pageshow',e=>{if(e.persisted){restore();render()}})
}

/* Capture image load failures even when the catalog is re-rendered. */
if(typeof document!=='undefined'){
 function checkLogo(img){if(img.matches?.('.provider-mark img')&&img.complete&&img.naturalWidth===0)img.hidden=true}
 document.addEventListener('error',event=>{if(event.target.matches?.('.provider-mark img'))event.target.hidden=true},true);
 document.querySelectorAll('.provider-mark img').forEach(checkLogo);
 document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.provider-mark img').forEach(checkLogo),{once:true});
}
