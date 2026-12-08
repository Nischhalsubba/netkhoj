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

 // Curated geography for documented leads, not an exhaustive municipal registry.
 const places={
 'Koshi':['Morang','Sunsari','Jhapa'],
 'Madhesh':['Parsa','Bara','Siraha','Dhanusha'],
 'Bagmati':['Kathmandu Valley','Chitwan','Makwanpur'],
 'Gandaki':['Kaski','Nawalpur'],
 'Lumbini':['Rupandehi','Banke','Nawalparasi'],
 'Karnali':['Surkhet'],'Sudurpashchim':['Kailali'],
 'Morang':['Biratnagar','Urlabari'],'Sunsari':['Itahari','Dharan','Inaruwa','Duhabi'],'Jhapa':['Surunga','Birtamode','Damak'],
 'Parsa':['Birgunj'],'Bara':['Simara'],'Siraha':['Lahan'],'Dhanusha':['Janakpur'],
 'Kathmandu Valley':['Kathmandu','Lalitpur','Bhaktapur'],'Chitwan':['Bharatpur','Sauraha'],'Makwanpur':['Hetauda'],
 'Kaski':['Pokhara'],'Rupandehi':['Butwal','Bhairahawa'],'Banke':['Nepalgunj'],'Kailali':['Dhangadhi']
 };
 const geography=typeof module==='object'&&module.exports?require('./research/geography.json'):(globalThis.NetKhojGeography||{rows:[]});
 const geoRows=geography.rows||[],geoOptions=new Map(),localNames=new Map();
 for(const r of geoRows){if(r.localEn)localNames.set(norm(r.localEn),(localNames.get(norm(r.localEn))||0)+1);}
 for(const r of geoRows){geoOptions.set(r.province+' province',{kind:'province',name:r.province});geoOptions.set(r.district+' district',{kind:'district',name:r.district});const name=r.localEn||r.localNe;let label=name+' — '+r.district;if(geoOptions.has(label))label+=' ('+r.code+')';geoOptions.set(label,{kind:'local',row:r});}
 const locationOptions=[...new Set([...Object.keys(places),...Object.values(places).flat(),...geoOptions.keys()])].sort((a,b)=>a.localeCompare(b));
 const knownAliases={'birtamod':'Birtamode','janakpurdham':'Janakpur'};
 function geographicAccepted(region){
  const hit=[...geoOptions.entries()].find(([key])=>norm(key)===norm(region))?.[1];if(!hit)return null;
  const accepted=new Set();
  const addLocal=r=>{if(r.localEn&&localNames.get(norm(r.localEn))===1){accepted.add(norm(r.localEn));if(knownAliases[norm(r.localEn)])accepted.add(norm(knownAliases[norm(r.localEn)]));}};
  if(hit.kind==='local'){addLocal(hit.row);if(['Kathmandu','Lalitpur','Bhaktapur'].includes(hit.row.localEn))accepted.add('kathmandu valley');}
  else {accepted.add(norm(hit.name));const selected=geoRows.filter(r=>hit.kind==='province'?r.province===hit.name:r.district===hit.name);for(const r of selected){if(hit.kind==='province')accepted.add(norm(r.district));addLocal(r)}}
  return accepted;
 }
 // Source observations retain their weaker branch status. Only explicit area records
 // and named service areas are included by default. Never treat a city as a premises check.
 const regionalSources={
 'Nepal Telecom':{kind:'area',areas:['Biratnagar','Kathmandu','Lalitpur','Bhaktapur','Bharatpur','Sauraha','Damak','Dhangadhi','Hetauda','Birgunj','Butwal','Bhairahawa','Itahari','Inaruwa','Nepalgunj','Janakpur','Kaski','Surkhet','Nawalparasi'],source:'https://www.ntc.net.np/services/fiber-to-the-home-ftth',note:'Official FTTH area/contact-office table; exact localities blank in retrieved copy; confirm the address.'},
 'WorldLink':{kind:'area',areas:['Biratnagar','Birgunj','Bhairahawa','Butwal','Birtamode','Chitwan','Damak','Dharan','Dhangadhi','Hetauda','Itahari','Janakpur'],source:'https://worldlink.com.np/worldlink-paisa-firta/',note:'Historic service-guarantee branch list; area lead, not a current quote.'},
 'Vianet':{kind:'branch',areas:['Biratnagar','Kathmandu','Lalitpur','Pokhara','Urlabari','Itahari','Inaruwa','Duhabi','Dharan','Birtamode','Damak'],source:'https://www.vianet.com.np/outlets/'},
 'CGNet':{kind:'branch',areas:['Kathmandu','Lalitpur','Dharan','Itahari','Lahan','Bhairahawa','Bharatpur','Pokhara','Birgunj','Nawalpur','Biratnagar','Simara'],source:'https://cgnet.com.np/branch-office'},
 'Subisu':{kind:'branch',areas:['Kathmandu Valley','Biratnagar','Birgunj','Birtamode','Butwal','Damak','Dhangadhi','Dharan','Hetauda','Itahari','Janakpur','Lahan','Bhairahawa','Nepalgunj','Surkhet'],source:'https://subisu.net.np/contact-us'},
 'Classic Tech':{kind:'branch',areas:['Kathmandu','Biratnagar','Nepalgunj'],source:'https://classic.com.np/support/',note:'Indexed official support page; opened copy unavailable.'},
 'TechMinds':{kind:'branch',areas:['Bharatpur'],source:'https://www.techminds.com.np/contact-us'},
 'Alisha Link':{kind:'area',areas:['Sauraha','Chitwan','Makwanpur','Nawalparasi'],source:'https://alishalink.com.np/'}
 };
 const descendants=(name)=>{const children=places[name]||[];return children.flatMap(x=>[x,...descendants(x)])};
 function regionalMatches(providers,region){
  const target=locationOptions.find(x=>norm(x)===norm(region));if(!target)return [];
  const accepted=geographicAccepted(target)||new Set([target,...descendants(target)].map(norm));
  // Valley is a named service region, not a claim of every street within each city.
  if(['Kathmandu','Lalitpur','Bhaktapur'].includes(target))accepted.add('kathmandu valley');
  const result=[];
  for(const p of providers){
   const source=regionalSources[p.name],area=String(p.coverage||'').split(/[,;]/).map(x=>x.trim()).filter(x=>accepted.has(norm(x)));
   const observed=source?.areas.filter(x=>accepted.has(norm(x)))||[];
   if(source?.kind==='area'&&observed.length){result.push({provider:p.name,kind:'area',areas:observed,source:source.source,note:source.note||'Published service area; exact address not confirmed'});continue;}
   if(area.length){result.push({provider:p.name,kind:'area',areas:area,source:p.source,note:'Archived coverage record; exact address not confirmed'});continue;}
   if(observed.length)result.push({provider:p.name,kind:'branch',areas:observed,source:source.source,note:source.note||'Provider outlet or branch; service coverage unconfirmed'});
  }
  return result;
 }

 return {coverageLeads,slug,addressEvidence,providerMark,regionalMatches,locationOptions,geographyCounts:geography.counts||{},geoOptions};
});

/* Shared archive shortlist on generated provider catalog pages. No verified-mode writes. */
if(typeof document!=='undefined'&&document.getElementById('providerCatalog')){
 const catalog=document.getElementById('providerCatalog'),buttons=[...catalog.querySelectorAll('cds-button[data-offer-id]')],tray=document.getElementById('providerTray'),status=document.getElementById('providerSelectionStatus'),key='netkhoj.selection.archive',valid=new Set((window.DATA?.offers||[]).map(o=>o.id));let selected=new Set();
 function restore(){try{const saved=JSON.parse(sessionStorage.getItem(key)||'[]');selected=new Set(Array.isArray(saved)?saved.filter(id=>valid.has(id)):[])}catch{selected=new Set()}}
 function render(){for(const b of buttons){const active=selected.has(b.dataset.offerId);b.setAttribute('aria-pressed',String(active));b.kind=active?'primary':'tertiary';b.textContent=active?'Selected · remove':'Toggle compare'}tray.hidden=selected.size===0;status.textContent=selected.size+(selected.size===1?' package selected':' packages selected');const q=new URLSearchParams();if(selected.size)q.set('selected',[...selected].join(','));for(const [id,hash] of [['providerShortlist','shortlist'],['providerCompare','compare']])document.getElementById(id).href='/'+(q.size?'?'+q:'')+'#'+hash}
 function save(){try{sessionStorage.setItem(key,JSON.stringify([...selected]))}catch{}render()}
 for(const b of buttons)b.addEventListener('click',()=>{const id=b.dataset.offerId;if(!valid.has(id))return;if(selected.has(id))selected.delete(id);else selected.add(id);save()});
 document.getElementById('providerClear').addEventListener('click',()=>{selected.clear();save();(buttons[0]||catalog.querySelector('a'))?.focus()});
 const information=document.querySelector('.provider-information cds-accordion-item'),compact=matchMedia('(max-width:760px)');if(information){information.open=!compact.matches;compact.addEventListener('change',e=>{information.open=!e.matches})}
 restore();render();window.addEventListener('pageshow',e=>{if(e.persisted){restore();render()}})
}

/* Capture image load failures even when the catalog is re-rendered. */
if(typeof document!=='undefined'){
 function checkLogo(img){if(img.matches?.('.provider-mark img')&&img.complete&&img.naturalWidth===0)img.hidden=true}
 document.addEventListener('error',event=>{if(event.target.matches?.('.provider-mark img'))event.target.hidden=true},true);
 document.querySelectorAll('.provider-mark img').forEach(checkLogo);
 document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.provider-mark img').forEach(checkLogo),{once:true});
}
