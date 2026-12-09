(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NetKhoj=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
function monthly(o){return valid(o.price)&&valid(o.months)&&o.months>0?o.price/o.months:null}
function ownership(first,renewal,years){return valid(first)&&Number.isInteger(years)&&years>=1&&(years===1||valid(renewal))?first+(years-1)*(renewal??0):null}
function filter(offers,f={}){return offers.filter(o=>valid(o.price)&&Number.isInteger(o.speed)&&o.speed>0&&Number.isInteger(o.months)&&o.months>0&&(!f.minSpeed||o.speed>=f.minSpeed)&&(Array.isArray(f.months)?f.months.includes(o.months):(!f.months||o.months===f.months))&&(f.budget==null||(valid(f.budget)&&(f.budgetBasis==='monthly'?monthly(o):o.price)<=f.budget))&&(!f.provider||o.isp===f.provider)&&(!f.basis||o.basis===f.basis)&&(!f.eligibility||o.eligibility===f.eligibility)&&(!f.query||[o.isp,o.variant,...(/\d/.test(f.query)?[o.speed+' Mbps']:[])].join(' ').toLowerCase().includes(f.query.trim().toLowerCase()))).sort((a,b)=>f.sort==='provider'?a.isp.localeCompare(b.isp)||a.speed-b.speed||a.months-b.months:f.sort==='speed'?b.speed-a.speed||monthly(a)-monthly(b):f.sort==='value'?monthly(a)/a.speed-monthly(b)/b.speed:f.sort==='total'?a.price-b.price:monthly(a)-monthly(b))}

function providerChoices(offers,choices={},sort='provider',preferPublished=false){
 const map=new Map();
 for(const o of offers){if(!o||typeof o.isp!=='string'||monthly(o)===null||!Number.isInteger(o.speed)||o.speed<=0)continue;if(!map.has(o.isp))map.set(o.isp,[]);map.get(o.isp).push(o)}
 const cheapest=(a,b)=>monthly(a)-monthly(b)||b.speed-a.speed||a.price-b.price||String(a.id).localeCompare(String(b.id));
 const groups=[...map].map(([provider,rows])=>{rows=rows.slice().sort((a,b)=>preferPublished?(Number(b.status==='published reference')-Number(a.status==='published reference')||cheapest(a,b)):cheapest(a,b));return {provider,rows,cheapest:rows[0],current:rows.find(o=>o.id===(Object.hasOwn(choices,provider)?choices[provider]:null))||rows[0]}});
 const key=o=>sort==='total'?o.price:sort==='speed'?-o.speed:sort==='value'?monthly(o)/o.speed:monthly(o);
 return groups.sort((a,b)=>(sort==='provider'?0:key(a.current)-key(b.current))||a.provider.localeCompare(b.provider));
}

const defaults={region:'',view:'providers',branchLeads:'off',query:'',provider:'',speed:'0',months:'0',budget:'',budgetBasis:'monthly',eligibility:'',basis:'',sort:'provider',group:'none',mode:'research'};
function decodeState(search,ids=[]){const p=new URLSearchParams(search),state={...defaults};state.region=(p.get('region')||'').slice(0,120);state.query=(p.get('query')||'').slice(0,120);state.provider=(p.get('provider')||'').slice(0,120);for(const [key,allowed] of Object.entries({view:['providers','all'],branchLeads:['off','on'],speed:['0','50','100','150','200','300','400','500','600'],group:['none','provider','speed','price'],budgetBasis:['monthly','total'],eligibility:['','new','renewal','unspecified'],basis:['','subscription','new connection total','posted price'],sort:['provider','monthly','total','speed','value'],mode:['archive','verified','published','research']})){if(p.has(key)&&allowed.includes(p.get(key)))state[key]=p.get(key)}if(!p.has('mode')&&p.has('selected')&&(p.get('selected')||'').split(',').every(id=>/^o\d+$/.test(id)))state.mode='archive';const term=p.get('months');if(term==='none'||term==='0'||(term&&/^[1-9]\d{0,3}(,[1-9]\d{0,3})*$/.test(term)&&term.length<=256&&term.split(',').every(n=>Number(n)<=120)))state.months=term;const b=p.get('budget');if(b!==null&&b!==''&&Number.isFinite(Number(b))&&Number(b)>=0&&Number(b)<=1e9){state.budget=b;if(!p.has('budgetBasis'))state.budgetBasis='total'}const permitted=new Set(ids);state.selected=[...new Set((p.get('selected')||'').split(',').filter(x=>permitted.has(x)))];return state}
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
return {providerChoices,monthly,ownership,filter,decodeState,encodeState,defaults,packageGroups,difference,connectionCost,matchRenewal};});
