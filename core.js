(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NetKhoj=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
// NTA Table 2.5: fixed broadband connections, national, end September 2026. Not distinct people or regional subscriptions.
const marketSnapshot=Object.freeze({asOf:'2026-09-30',source:'https://nta.gov.np/uploads/contents/MIS_Ashoj_2083.pdf#page=11',total:3597063});
const marketRows={"Arrownet":[14562,0.4],"Broadlink":[35541,0.99],"CGNet":[95818,2.66],"Chitrawan Unique Net":[7310,0.2],"Classic Tech":[306176,8.51],"DishHome":[375960,10.45],"Everest Wireless":[15316,0.43],"Fiberworld":[39803,1.11],"Firstlink":[8432,0.23],"Konnect Nepal":[26642,0.74],"Nepal Telecom":[401190,11.15],"Pokhara Internet":[10375,0.29],"Sajilo Net":[47277,1.31],"SmartLink":[9342,0.26],"Subisu":[273770,7.61],"TechMinds":[109032,3.03],"Vianet":[380706,10.58],"Websurfer":[173901,4.83],"WiFi Nepal":[120996,3.36],"WorldLink":[1123700,31.24]};
function providerMetric(name){if(!Object.hasOwn(marketRows,name))return null;const [subscriptions,marketShare]=marketRows[name];return {subscriptions,marketShare,asOf:marketSnapshot.asOf,source:marketSnapshot.source};}
const metricSorts=['subscribers','subscribersAsc','marketShare','marketShareAsc'];
function isProviderMetricSort(sort){return metricSorts.includes(sort)}
function compareProviderMetric(a,b,sort){const k=sort.startsWith('marketShare')?'marketShare':'subscriptions',x=providerMetric(a)?.[k],y=providerMetric(b)?.[k];if(x==null||y==null)return x==null&&y==null?a.localeCompare(b):x==null?1:-1;return (sort.endsWith('Asc')?x-y:y-x)||a.localeCompare(b)}
function monthly(o){return valid(o.price)&&valid(o.months)&&o.months>0?o.price/o.months:null}
function ownership(first,renewal,years){return valid(first)&&Number.isInteger(years)&&years>=1&&(years===1||valid(renewal))?first+(years-1)*(renewal??0):null}
function filter(offers,f={}){return offers.filter(o=>valid(o.price)&&Number.isInteger(o.speed)&&o.speed>0&&Number.isInteger(o.months)&&o.months>0&&(!f.minSpeed||o.speed>=f.minSpeed)&&(Array.isArray(f.months)?f.months.includes(o.months):(!f.months||o.months===f.months))&&(f.budget==null||(valid(f.budget)&&(f.budgetBasis==='monthly'?monthly(o):o.price)<=f.budget))&&(!f.provider||o.isp===f.provider)&&(!f.basis||o.basis===f.basis)&&(!f.eligibility||o.eligibility===f.eligibility)&&(!f.query||[o.isp,o.variant,...(/\d/.test(f.query)?[o.speed+' Mbps']:[])].join(' ').toLowerCase().includes(f.query.trim().toLowerCase()))).sort((a,b)=>isProviderMetricSort(f.sort)?compareProviderMetric(a.isp,b.isp,f.sort)||monthly(a)-monthly(b):f.sort==='provider'?a.isp.localeCompare(b.isp)||a.speed-b.speed||a.months-b.months:f.sort==='speed'?b.speed-a.speed||monthly(a)-monthly(b):f.sort==='value'?monthly(a)/a.speed-monthly(b)/b.speed:f.sort==='total'?a.price-b.price:monthly(a)-monthly(b))}

function providerChoices(offers,choices={},sort='provider',preferPublished=false){
 const map=new Map();
 for(const o of offers){if(!o||typeof o.isp!=='string'||monthly(o)===null||!Number.isInteger(o.speed)||o.speed<=0)continue;if(!map.has(o.isp))map.set(o.isp,[]);map.get(o.isp).push(o)}
 const cheapest=(a,b)=>monthly(a)-monthly(b)||b.speed-a.speed||a.price-b.price||String(a.id).localeCompare(String(b.id));
 const groups=[...map].map(([provider,rows])=>{rows=rows.slice().sort((a,b)=>preferPublished?(Number(b.status==='published reference')-Number(a.status==='published reference')||cheapest(a,b)):cheapest(a,b));return {provider,rows,cheapest:rows[0],current:rows.find(o=>o.id===(Object.hasOwn(choices,provider)?choices[provider]:null))||rows[0]}});
 const key=o=>sort==='total'?o.price:sort==='speed'?-o.speed:sort==='value'?monthly(o)/o.speed:monthly(o);
 return groups.sort((a,b)=>isProviderMetricSort(sort)?compareProviderMetric(a.provider,b.provider,sort):(sort==='provider'?0:key(a.current)-key(b.current))||a.provider.localeCompare(b.provider));
}

const defaults={region:'',view:'providers',branchLeads:'off',query:'',provider:'',speed:'0',months:'0',budget:'',budgetBasis:'monthly',eligibility:'',basis:'',sort:'provider',group:'none',mode:'research'};
function decodeState(search,ids=[]){const p=new URLSearchParams(search),state={...defaults};state.region=(p.get('region')||'').slice(0,120);state.query=(p.get('query')||'').slice(0,120);state.provider=(p.get('provider')||'').slice(0,120);for(const [key,allowed] of Object.entries({view:['providers','all'],branchLeads:['off','on'],speed:['0','50','100','150','200','300','400','500','600'],group:['none','provider','speed','price'],budgetBasis:['monthly','total'],eligibility:['','new','renewal','unspecified'],basis:['','subscription','new connection total','posted price'],sort:['provider','monthly','total','speed','value',...metricSorts],mode:['archive','verified','published','research']})){if(p.has(key)&&allowed.includes(p.get(key)))state[key]=p.get(key)}if(!p.has('mode')&&p.has('selected')&&(p.get('selected')||'').split(',').every(id=>/^o\d+$/.test(id)))state.mode='archive';const term=p.get('months');if(term==='none'||term==='0'||(term&&/^[1-9]\d{0,3}(,[1-9]\d{0,3})*$/.test(term)&&term.length<=256&&term.split(',').every(n=>Number(n)<=120)))state.months=term;const b=p.get('budget');if(b!==null&&b!==''&&Number.isFinite(Number(b))&&Number(b)>=0&&Number(b)<=1e9){state.budget=b;if(!p.has('budgetBasis'))state.budgetBasis='total'}const permitted=new Set(ids);state.selected=[...new Set((p.get('selected')||'').split(',').filter(x=>permitted.has(x)))];return state}
function encodeState(state){const p=new URLSearchParams();for(const key of Object.keys(defaults))if(state[key]!=null&&state[key]!==defaults[key])p.set(key,state[key]);if(state.budget!==''&&state.budget!=null)p.set('budgetBasis',state.budgetBasis||'monthly');if(state.mode==='research'&&state.selected?.length)p.set('mode','research');if(state.selected?.length)p.set('selected',[...new Set(state.selected)].join(','));return p.toString()?'?'+p.toString():''}
function packageGroups(offers,group='provider'){
 const packages=new Map();for(const o of offers){const key=JSON.stringify([o.isp,o.speed,o.variant,o.eligibility,o.basis]);if(!packages.has(key))packages.set(key,[]);packages.get(key).push(o)}
 const out=[...packages.values()].map(rows=>{const o=rows[0],band=Math.floor(Math.min(...rows.map(monthly))/500)*500;return {rows:rows.slice().sort((a,b)=>a.months-b.months),label:group==='speed'?o.speed+' Mbps':group==='price'?o.basis+' · NPR '+band.toLocaleString('en-NP')+'–'+(band+499.99).toLocaleString('en-NP')+' / mo (lowest documented matching term)':o.isp,band}});
 return out.sort((a,b)=>group==='speed'?b.rows[0].speed-a.rows[0].speed:group==='price'?a.rows[0].basis.localeCompare(b.rows[0].basis)||a.band-b.band:a.rows[0].isp.localeCompare(b.rows[0].isp));
}
function difference(values){return new Set(values.filter(v=>v!==null&&v!==undefined&&v!=='NA'&&v!=='Unknown'&&v!=='Unavailable')).size>1}
function connectionCost({price,basis,fees,complete=false}={}){
 const unknown={upfront:null,nonrefundable:null};
 if(!valid(price)||!['subscription','new connection total'].includes(basis)||complete!==true||!Array.isArray(fees)||fees.length>100)return unknown;
 let extra=0,refund=0,includedTotal=0;
 for(const f of fees){if(!f||!valid(f.amount)||typeof f.included!=='boolean'||typeof f.refundable!=='boolean'||(basis==='new connection total'&&!f.included))return unknown;if(f.included)includedTotal+=f.amount;else extra+=f.amount;if(f.refundable)refund+=f.amount}
 if(includedTotal>price||!Number.isFinite(price+extra)||refund>price+extra)return unknown;
 const round=n=>Math.round(n*100)/100;
 return {upfront:round(price+extra),nonrefundable:round(price+extra-refund)};
}
function matchRenewal(first,offers){
 const none={status:'not-listed'};
 if(!first||first.eligibility!=='new'||!['subscription','new connection total'].includes(first.basis)||!valid(first.price)||!Array.isArray(offers)||!['archived','archived calculated','verified'].includes(first.status))return none;
 const matches=offers.filter(o=>o&&o.eligibility==='renewal'&&o.basis==='subscription'&&o.status===first.status&&o.isp===first.isp&&o.speed===first.speed&&o.variant===first.variant&&o.months===first.months&&valid(o.price));
 if(matches.length!==1)return matches.length?{status:'ambiguous'}:none;
 return {status:'matched',offer:matches[0]};
}

function annualProjection(first,offers,years){if(!first||first.months!==12||first.eligibility!=='new'||first.basis!=='new connection total'||!['archived','archived calculated','verified'].includes(first.status)||!valid(first.price)||![1,3,5].includes(years))return null;if(years===1)return first.price;const matched=matchRenewal(first,offers);return matched.status==='matched'?ownership(first.price,matched.offer.price,years):null;}
function reviewSample(reviews){if(!Array.isArray(reviews)||!reviews.length||reviews.some(r=>!Number.isInteger(r?.rating)||r.rating<1||r.rating>5))return null;return {count:reviews.length,average:reviews.reduce((n,r)=>n+r.rating,0)/reviews.length};}
function comparisonFocus(offers,criterion,reviews={}){
 const labels={speed:'Highest advertised speed',monthly:'Lowest shown monthly amount',term:'Lowest shown term payment',value:'Lowest shown cost per Mbps',reviews:'Highest loaded review average'};
 const none=message=>({ids:[],label:labels[criterion]||'',message});
 if(!labels[criterion]||offers.length<2)return none('Select at least two plans to compare.');
 const reviewFor=o=>Object.hasOwn(reviews,o.isp)?reviews[o.isp]:null;
 const values=offers.map(o=>criterion==='speed'?o.speed:criterion==='monthly'?monthly(o):criterion==='term'?o.price:criterion==='value'?(monthly(o)!==null&&valid(o.speed)&&o.speed>0?monthly(o)/o.speed:null):reviewFor(o)?.average);
 if(criterion==='reviews'&&(new Set(offers.map(o=>o.isp)).size<2||offers.some(o=>!reviewFor(o)||reviewFor(o).count<5)))return none('At least five loaded approved reviews per selected provider and two distinct providers are required to highlight a review leader.');
 if(values.some(v=>!valid(v))||values.every(v=>v===values[0]))return none(values.every(v=>valid(v))?'Selected plans tie on this criterion.':'Insufficient documented values for this criterion.');
 const best=(criterion==='speed'||criterion==='reviews'?Math.max:Math.min)(...values);
 return {ids:offers.filter((o,i)=>values[i]===best).map(o=>o.id),label:labels[criterion],message:criterion==='reviews'?'Provider-level average of loaded moderated reviews only; not a full-population rating or a plan-specific review.':criterion==='speed'?'Advertised download speed, not measured performance.':'Displayed amounts only; terms, taxes, fees, eligibility and evidence dates may differ. Not a verified cheapest plan or overall recommendation.'};
}
return {providerMetric,marketSnapshot,isProviderMetricSort,compareProviderMetric,comparisonFocus,reviewSample,providerChoices,monthly,ownership,filter,decodeState,encodeState,defaults,packageGroups,difference,connectionCost,matchRenewal,annualProjection};});
