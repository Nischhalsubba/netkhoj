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
 // One selectable value per administrative entity. Retain established city URLs
 // as canonical values when they identify a unique local level; old composite
 // values continue to resolve through the aliases map.
 const legacyNames=[...new Set([...Object.keys(places),...Object.values(places).flat()])];
 const legacySet=new Set(legacyNames.map(norm)),aliases=new Map(),locationMeta=new Map();
 const localType=r=>r.localNe.includes('उपमहानगरपालिका')?'Sub-metropolitan City':r.localNe.includes('महानगरपालिका')?'Metropolitan City':r.localNe.includes('गाउँपालिका')?'Rural Municipality':'Municipality';
 for(const [key,g] of geoOptions){
  if(g.kind==='local'){
   const r=g.row,local=r.localEn||(r.code==='30608'?'Kathmandu':r.localNe),unique=r.localEn?localNames.get(norm(r.localEn))===1:r.code==='30608';
   const value=unique&&legacySet.has(norm(local))&&!geoRows.some(x=>norm(x.province)===norm(local))?legacyNames.find(n=>norm(n)===norm(local)):key;
   aliases.set(norm(key),value);
   locationMeta.set(value,{value,kind:'local',name:local,label:local+(r.localEn||r.code==='30608'?' '+localType(r):'')+' · '+r.district+' District',row:r});
  }else{
   const value=key,label=g.name+(g.kind==='district'?' District':' Province');
   locationMeta.set(value,{value,kind:g.kind,name:g.name,label});
   if(g.kind==='province'||(!geoRows.some(r=>norm(r.localEn)===norm(g.name))&&g.name!=='Kathmandu'))aliases.set(norm(g.name),value);
  }
 }
 for(const name of legacyNames)if(!locationMeta.has(name)&&!aliases.has(norm(name)))locationMeta.set(name,{value:name,kind:'legacy',name,label:name+(name==='Kathmandu Valley'?' · Region':' · Recorded service area')});
 for(const value of locationMeta.keys())aliases.set(norm(value),value);
 const locationOptions=[...locationMeta.keys()].sort((a,b)=>locationMeta.get(a).label.localeCompare(locationMeta.get(b).label));
 function canonicalRegion(value){return aliases.get(norm(value))||String(value??'').trim()}
 function locationLabel(value){return groupChoices.has(value)?locationPickerLabel(value)+' · choose district or area type':locationMeta.get(canonicalRegion(value))?.label||String(value??'')}
 function locationFilter(value,query){const q=norm(query),m=locationMeta.get(canonicalRegion(value));if(!q)return true;if(!m)return norm(value).includes(q);return norm(m.name).includes(q)||norm(m.label)===q||norm(m.value)===q||(m.kind!=='local'&&norm(m.label).includes(q));}

 // A name is listed once in the primary picker; ambiguous entities remain
 // individually addressable through a second Carbon select. Never combine coverage.
 const byName=new Map(),groupChoices=new Map(),choiceToGroup=new Map();
 for(const value of locationOptions){const key=norm(locationMeta.get(value).name);if(!byName.has(key))byName.set(key,[]);byName.get(key).push(value);}
 const locationPickerOptions=[...byName.entries()].map(([name,values])=>{
  if(values.length===1)return values[0];
  const group='@location:'+name;groupChoices.set(group,values);for(const value of values)choiceToGroup.set(value,group);return group;
 }).sort((a,b)=>locationPickerLabel(a).localeCompare(locationPickerLabel(b)));
 function locationPickerLabel(value){const choices=groupChoices.get(value);return choices?locationMeta.get(choices[0]).name:locationLabel(value);}
 function locationPickerChoices(value){return [...(groupChoices.get(value)||[])];}
 function locationPickerFilter(value,query){const choices=groupChoices.get(value);return choices?choices.some(v=>locationFilter(v,query)):locationFilter(value,query);}
 function locationChoiceLabel(value){const meta=locationMeta.get(value);if(!meta)return String(value);if(meta.kind==='local')return meta.row.district+' District · '+localType(meta.row);if(meta.kind==='district')return 'District · '+(geoRows.find(r=>r.district===meta.name)?.province||'')+' Province';if(meta.kind==='province')return 'Province';return meta.label;}

 // A missing catalog match is never negative coverage evidence.
 function locationVisibility(providers=[],{reviewedAbsences=officialCoverageAudit.reviewedAbsences||[],now=Date.now()}={}){
  const names=new Map(providers.map(p=>[p.name,p]));
  for(const name of [...Object.keys(regionalSources),...scopedCoverage.map(x=>x.provider),...(officialCoverageAudit.observations||[]).map(x=>x.provider)])if(!names.has(name))names.set(name,{name});
  const all=[...names.values()],statuses=new Map(),day=86400000;
  const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)?Date.parse(s):NaN;
  function officialReview(record,value){
   if(!record||record.location!==value||record.scope!=='all-internet-access-providers-and-technologies'||record.status!=='approved'||record.allProvidersReviewed!==true||record.allTechnologiesReviewed!==true)return false;
   const start=validDate(record.observedOn),end=validDate(record.expiresOn);
   if(!Number.isFinite(start)||!Number.isFinite(end)||start>now||end<=now||end<=start||end-start>90*day)return false;
   if(!Array.isArray(record.sources)||record.sources.length<2)return false;
   const hosts=record.sources.map(s=>typeof s==='string'?s.match(/^https:\/\/([a-z0-9.-]+)(?:\/[^\s]*)?$/i)?.[1]?.toLowerCase().replace(/^www\./,''):undefined);
   return hosts.every(Boolean)&&hosts.includes('nta.gov.np')&&new Set(hosts).size>=2;
  }
  function status(value){
   if(statuses.has(value))return statuses.get(value);
   const meta=locationMeta.get(value);if(!meta)return 'unknown';
   const leads=regionalMatches(all,value);
   const state=leads.some(x=>x.kind==='area')?'area':leads.length?'branch':reviewedAbsences.some(x=>officialReview(x,value))?'confirmed-absent':'unknown';
   statuses.set(value,state);return state;
  }
  const available=value=>status(value)!=='confirmed-absent';
  const choices=value=>locationPickerChoices(value).filter(available);
  const options=locationPickerOptions.filter(value=>groupChoices.has(value)?choices(value).length>0:available(value));
  const suffix=value=>status(value)==='unknown'?' · Coverage unconfirmed':status(value)==='branch'?' · Branch lead only':'';
  return {options,choices,status,label:value=>locationPickerLabel(value)+(groupChoices.has(value)?'':suffix(value)),choiceLabel:value=>locationChoiceLabel(value)+suffix(value)};
 }
 // District-only public picker. Keep full geographic source data for evidence mapping and legacy links.
 function districtOptions(providers=[]){
  return [...geoOptions].filter(([value,m])=>m.kind==='district'&&regionalMatches(providers,value).some(e=>e.kind==='area')).map(([value,m])=>({value,label:m.name})).sort((a,b)=>a.label.localeCompare(b.label));
 }
 function canonicalDistrict(value){
  const q=norm(value);if(!q||q==='all nepal')return '';
  const direct=[...geoOptions].find(([k,m])=>m.kind==='district'&&(norm(k)===q||norm(m.name)===q));
  if(direct)return direct[0];
  const meta=locationMeta.get(canonicalRegion(value));if(meta?.kind==='local')return meta.row.district+' district';
  const legacy=[...geoOptions].filter(([k,m])=>m.kind==='district'&&(places[m.name]||[]).some(x=>norm(x)===q));
  return legacy.length===1?legacy[0][0]:'';
 }
 function createDistrictPicker(combo,onChange,{allNepal=true,providers=[]}={}){
  const districts=districtOptions(providers),valid=new Set(districts.map(d=>d.value));let chosen='';
  const districtNe=new Map(geoRows.map(r=>[r.district,r.districtNe]));const choices=allNepal?[{value:'All Nepal',label:'All Nepal / सबै नेपाल'},...districts]:districts;
  combo.removeAttribute('allow-custom-value');
  combo.shouldFilterItem=({item,inputValue})=>{const value=item?.getAttribute('value');return value==='All Nepal'?norm('All Nepal').includes(norm(inputValue)):districts.some(d=>d.value===value&&(norm(d.label).includes(norm(inputValue))||String(districtNe.get(d.label)||'').includes(String(inputValue||''))||canonicalDistrict(inputValue)===d.value))};
  combo.replaceChildren(...choices.map(d=>{const item=document.createElement('cds-combo-box-item');item.setAttribute('value',d.value);item.textContent=d.label+(districtNe.get(d.label)?' / '+districtNe.get(d.label):'');return item}));
  function set(value){const district=canonicalDistrict(value);chosen=valid.has(district)?district:'';combo.value=chosen||(allNepal?'All Nepal':'')}
  combo.addEventListener('cds-combo-box-selected',e=>{const raw=String(e.detail?.item?.value??e.detail?.value??combo.value??'');set(raw);onChange()});
  return {get value(){return chosen},set};
 }
 function createLocationPicker(combo,onChange,{allNepal=false,providers=[]}={}){
  let secondary=null,chosen='';
  const visibility=locationVisibility(providers);
  const values=allNepal?['All Nepal',...visibility.options]:visibility.options;
  combo.shouldFilterItem=({item,inputValue})=>locationPickerFilter(item?.getAttribute('value'),inputValue);
  combo.replaceChildren(...values.map(value=>{const item=document.createElement('cds-combo-box-item');item.setAttribute('value',value);item.textContent=value==='All Nepal'?value:visibility.label(value);return item;}));
  function showChoices(primary,preferred=''){
   secondary?.remove();secondary=null;
   const choices=visibility.choices(primary);
   if(!choices.length){chosen=canonicalRegion(primary);return;}
   chosen=choices.includes(preferred)?preferred:primary;
   const select=document.createElement('cds-select');secondary=select;select.setAttribute('id',combo.getAttribute('id')+'Disambiguation');select.setAttribute('label-text','Choose district or area type');select.setAttribute('size','md');
   const placeholder=document.createElement('cds-select-item');placeholder.setAttribute('value','');placeholder.textContent='Choose one';if(chosen===primary)placeholder.setAttribute('selected','');select.append(placeholder);
   const labels=choices.map(visibility.choiceLabel);
   choices.forEach((value,i)=>{const item=document.createElement('cds-select-item');item.setAttribute('value',value);item.textContent=labels.filter(x=>x===labels[i]).length>1?labels[i]+' · '+(locationMeta.get(value).row?.code||value):labels[i];if(value===chosen)item.setAttribute('selected','');select.append(item);});
   combo.insertAdjacentElement('afterend',select);select.value=chosen===primary?'':chosen;
   select.addEventListener('cds-select-selected',()=>{chosen=choices.includes(select.value)?select.value:primary;onChange();});
  }
  function set(value){const exact=canonicalRegion(value),primary=choiceToGroup.get(exact)||exact;combo.value=primary;showChoices(primary,exact);}
  combo.addEventListener('cds-combo-box-selected',e=>{const raw=String(e.detail?.item?.value??e.detail?.value??combo.value??'');const named='@location:'+norm(raw);const primary=groupChoices.has(named)?named:choiceToGroup.get(canonicalRegion(raw))||raw;combo.value=primary;showChoices(primary);onChange();});
  return {get value(){return chosen;},set};
 }

 const knownAliases={'birtamod':'Birtamode','janakpurdham':'Janakpur'};
 function geographicAccepted(region){
  const meta=locationMeta.get(canonicalRegion(region)),hit=meta?.kind==='local'?{kind:'local',row:meta.row}:meta?.kind==='district'||meta?.kind==='province'?meta:null;if(!hit)return null;
  const accepted=new Set();
  const addLocal=r=>{if(r.localEn&&localNames.get(norm(r.localEn))===1){accepted.add(norm(r.localEn));if(knownAliases[norm(r.localEn)])accepted.add(norm(knownAliases[norm(r.localEn)]));}};
  if(hit.kind==='local'){addLocal(hit.row);if(hit.row.code==='30608')accepted.add('kathmandu');if(['30608','30802','30702'].includes(hit.row.code))accepted.add('kathmandu valley');}
  else {accepted.add(norm(hit.name));const selected=geoRows.filter(r=>hit.kind==='province'?r.province===hit.name:r.district===hit.name);for(const r of selected){if(hit.kind==='province')accepted.add(norm(r.district));addLocal(r);if(r.code==='30608')accepted.add('kathmandu');if(['30608','30802','30702'].includes(r.code))accepted.add('kathmandu valley');}}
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
 // Local evidence is scoped by district and official local-level code.
 // A district claim never implies serviceability in every municipality.
 const baseOfficialCoverageAudit=typeof module==='object'&&module.exports?require('./research/reconciled-tariffs-2026-12-08.json').officialCoverageAudit:(globalThis.NetKhojOfficialCoverage||{counts:[],observations:[]});
 const districtRefresh=typeof module==='object'&&module.exports?require('./research/district-refresh-2026-12-09.json'):(globalThis.NetKhojDistrictRefresh||{observations:[],additionalProviders:[]});
 const freshObservations=districtRefresh.observations||[];
 const observationKey=e=>JSON.stringify([e.provider,e.district,e.kind]);
 const freshKeys=new Set(freshObservations.map(observationKey));
 const combinedObservations=[...freshObservations,...(baseOfficialCoverageAudit.observations||[]).filter(e=>!freshKeys.has(observationKey(e))||e.localities?.length||e.localCodes?.length)];
 const affected=new Set(freshObservations.map(e=>e.provider));
 const combinedCounts=(baseOfficialCoverageAudit.counts||[]).map(c=>affected.has(c.provider)?{...c,namedDistrictCount:new Set(combinedObservations.filter(e=>e.provider===c.provider).map(e=>e.district)).size}:c);
 for(const name of affected)if(!combinedCounts.some(c=>c.provider===name)){const rows=combinedObservations.filter(e=>e.provider===name);combinedCounts.push({provider:name,namedDistrictCount:new Set(rows.map(e=>e.district)).size,reportedDistrictCount:null,scope:'Named area or branch records; serviceability not confirmed',source:rows[0].source,observedOn:districtRefresh.observedOn,addressVerified:false})}
 const officialCoverageAudit={...baseOfficialCoverageAudit,observations:combinedObservations,counts:combinedCounts};

 const scopedCoverage=[
  {provider:'Subisu',district:'Lalitpur',localCodes:['30802'],kind:'area',source:'https://subisu.net.np/blog-detail/top-5-benefits-of-using-optical-fiber-internet-in-nepal',note:'Provider historical FTTH statement names Lalitpur; confirm current service at the address.',observedOn:'2026-12-08'},
  {provider:'Subisu',allDistricts:true,kind:'area',source:'https://subisu.net.np/about-us',note:'Provider claims presence in all 77 districts; not municipality or address availability.',observedOn:'2026-12-08'},
  {provider:'Websurfer',district:'Lalitpur',localCodes:['30801','30802','30803'],kind:'area',source:'https://www.websurfer.com.np/internet-service-provider/websurfer-isp-in-nepal-Nepal',note:'Official service-location list names Lalitpur, Mahalaxmi and Godawari plus localities. Confirm exact premises.',observedOn:'2026-12-08'},
  {provider:'Nepal Telecom',district:'Lalitpur',localCodes:['30801','30802'],kind:'area',source:'https://www.ntc.net.np/services/fiber-to-the-home-ftth',note:'FTTH listing includes Lubhu, Patan and Gwarko; exact address unconfirmed.',observedOn:'2026-12-08'},
  {provider:'Vianet',district:'Lalitpur',localCodes:['30802'],kind:'area',source:'https://www.vianet.com.np/new-customer-service-centers-at-kl-tower-chabahil-and-hattigauda-commercial-complex/',note:'Historical provider fiber coverage statement for Lalitpur; current address not checked.',observedOn:'2026-12-08'},
  {provider:'DishHome',district:'Lalitpur',kind:'area',source:'https://english.nepalnews.com/s/business/dishhome-fibernet-extends-services-to-birgunj/',note:'2021 service expansion report names Lalitpur; historical district lead, not current address confirmation.',observedOn:'2026-12-08'},
  {provider:'Classic Tech',district:'Lalitpur',kind:'area',source:'https://republicaorigin.nagariknetwork.com/news/classic-tech-increasing-market-presence-with-faster-internet',note:'Historical service report names Lalitpur district; current local service unconfirmed.',observedOn:'2026-12-08'},
  {provider:'WiFi Nepal',district:'Lalitpur',localCodes:['30802'],kind:'branch',source:'https://wifinepal.com.np/contact/',note:'Provider office at Lagankhel; office alone is not coverage.',observedOn:'2026-12-08'},
  {provider:'Broadlink',district:'Lalitpur',localCodes:['30802'],kind:'branch',source:'https://broadlink.com.np/contact/',note:'Provider contact office in Sanepa; office alone is not coverage.',observedOn:'2026-12-08'}
 ];
 function officialMatches(provider,meta){
 if(!meta)return [];
 return (officialCoverageAudit.observations||[]).filter(e=>e.provider===provider&&(meta.kind==='district'?e.district===meta.name:meta.kind==='province'?geoRows.some(r=>r.district===e.district&&r.province===meta.name):meta.kind==='local'?e.district===meta.row.district&&(e.localCodes?.includes(meta.row.code)||e.localities.some(l=>norm(l)!==norm(e.district)&&norm(l)===norm(meta.name))):meta.kind==='legacy'?e.localities.some(l=>norm(l)!==norm(e.district)&&norm(l)===norm(meta.name)):false));
 }
 function scopedMatches(provider,meta){
  if(!meta)return [];
  return scopedCoverage.filter(e=>e.provider===provider&&(
   meta.kind==='local'?e.localCodes?.includes(meta.row.code):
   meta.kind==='district'?e.allDistricts||e.district===meta.name:
   meta.kind==='province'?e.allDistricts||geoRows.some(r=>r.district===e.district&&r.province===meta.name):
   meta.value==='Kathmandu Valley'?e.district==='Lalitpur':false));
 }
 const descendants=(name)=>{const children=places[name]||[];return children.flatMap(x=>[x,...descendants(x)])};
 function regionalMatches(providers,region){
  const target=canonicalRegion(region);if(!locationMeta.has(target))return [];const meta=locationMeta.get(target);
  const accepted=geographicAccepted(target)||new Set([target,...descendants(target)].map(norm));
  // Valley is a named service region, not a claim of every street within each city.
  if(['Kathmandu','Lalitpur','Bhaktapur'].includes(target))accepted.add('kathmandu valley');
  const result=[];
  for(const p of providers){
   const source=regionalSources[p.name],area=String(p.coverage||'').split(/[,;]/).map(x=>x.trim()).filter(x=>accepted.has(norm(x)));
   const observed=source?.areas.filter(x=>accepted.has(norm(x)))||[];
   const scoped=[...scopedMatches(p.name,meta),...officialMatches(p.name,meta)],specific=scoped.find(x=>x.kind==='area');
   if(specific){result.push({provider:p.name,kind:'area',areas:[specific.district||meta.name],source:specific.source,note:specific.note,scope:meta.kind,observedOn:specific.observedOn});continue;}
   if(source?.kind==='area'&&observed.length){result.push({provider:p.name,kind:'area',areas:observed,source:source.source,note:source.note||'Published service area; exact address not confirmed'});continue;}
   if(area.length){result.push({provider:p.name,kind:'area',areas:area,source:p.source,note:'Archived coverage record; exact address not confirmed'});continue;}
   const branch=scoped.find(x=>x.kind==='branch');if(branch){result.push({provider:p.name,kind:'branch',areas:[branch.district],source:branch.source,note:branch.note,observedOn:branch.observedOn});continue;}
   if(observed.length)result.push({provider:p.name,kind:'branch',areas:observed,source:source.source,note:source.note||'Provider outlet or branch; service coverage unconfirmed'});
  }
  return result;
 }

 return {districtRefresh,districtOptions,canonicalDistrict,createDistrictPicker,coverageLeads,slug,addressEvidence,providerMark,regionalMatches,locationOptions,locationLabel,locationFilter,canonicalRegion,locationPickerOptions,locationPickerLabel,locationPickerChoices,locationPickerFilter,createLocationPicker,locationVisibility,scopedCoverage,officialCoverageAudit,geographyCounts:geography.counts||{},geoOptions};
});

/* Shared archive shortlist on generated provider catalog pages. No verified-mode writes. */
if(typeof document!=='undefined'&&document.getElementById('providerCatalog')){
 const catalog=document.getElementById('providerCatalog'),buttons=[...catalog.querySelectorAll('cds-button[data-offer-id]')],tray=document.getElementById('providerTray'),status=document.getElementById('providerSelectionStatus'),key='netkhoj.selection.archive',valid=new Set((window.DATA?.offers||[]).map(o=>o.id));let selected=new Set();
 function restore(){try{const saved=JSON.parse(sessionStorage.getItem(key)||'[]');selected=new Set(Array.isArray(saved)?saved.filter(id=>valid.has(id)):[])}catch{selected=new Set()}}
 function render(){for(const b of buttons){const active=selected.has(b.dataset.offerId);b.setAttribute('aria-pressed',String(active));b.kind=active?'secondary':'tertiary';b.textContent=active?'Added · Remove':'Compare plan'}tray.hidden=selected.size===0;status.textContent=selected.size+(selected.size===1?' package selected':' packages selected');const q=new URLSearchParams({mode:'archive'});if(selected.size)q.set('selected',[...selected].join(','));for(const [id,hash] of [['providerShortlist','shortlist'],['providerCompare','compare']])document.getElementById(id).href='/'+(q.size?'?'+q:'')+'#'+hash}
 function save(){try{sessionStorage.setItem(key,JSON.stringify([...selected]));const mixedKey='netkhoj.selection.research',mixed=JSON.parse(sessionStorage.getItem(mixedKey)||'[]');const retained=Array.isArray(mixed)?mixed.filter(id=>typeof id==='string'&&!valid.has(id)):[];sessionStorage.setItem(mixedKey,JSON.stringify([...new Set([...retained,...selected])]));}catch{}render()}
 for(const b of buttons)b.addEventListener('click',()=>{const id=b.dataset.offerId;if(!valid.has(id))return;if(selected.has(id))selected.delete(id);else selected.add(id);save()});
 document.getElementById('providerCompareAction')?.addEventListener('click',()=>{if(selected.size)location.href=document.getElementById('providerCompare').href});
 document.getElementById('providerClear').addEventListener('click',()=>{selected.clear();save();(buttons[0]||catalog.querySelector('a'))?.focus()});
 const information=document.querySelector('.provider-information cds-accordion-item');if(information)information.open=false;
 document.querySelector('a[href="#providerInfo"]')?.addEventListener('click',()=>{if(information)information.open=true});
 restore();render();window.addEventListener('pageshow',e=>{if(e.persisted){restore();render()}})
}

/* Capture image load failures even when the catalog is re-rendered. */
if(typeof document!=='undefined'){
 function checkLogo(img){if(img.matches?.('.provider-mark img')&&img.complete&&img.naturalWidth===0)img.hidden=true}
 document.addEventListener('error',event=>{if(event.target.matches?.('.provider-mark img'))event.target.hidden=true},true);
 document.querySelectorAll('.provider-mark img').forEach(checkLogo);
 document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.provider-mark img').forEach(checkLogo),{once:true});
}
