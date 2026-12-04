(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NetKhoj=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
function monthly(o){return valid(o.price)&&valid(o.months)&&o.months>0?o.price/o.months:null}
function ownership(first,renewal,years){return valid(first)&&Number.isInteger(years)&&years>=1&&(years===1||valid(renewal))?first+(years-1)*(renewal??0):null}
function filter(offers,f={}){return offers.filter(o=>valid(o.price)&&Number.isInteger(o.speed)&&o.speed>0&&Number.isInteger(o.months)&&o.months>0&&(!f.minSpeed||o.speed>=f.minSpeed)&&(!f.months||o.months===f.months)&&(f.budget==null||(valid(f.budget)&&o.price<=f.budget))&&(!f.basis||o.basis===f.basis)&&(!f.eligibility||o.eligibility===f.eligibility)&&(!f.query||o.isp.toLowerCase().includes(f.query.trim().toLowerCase()))).sort((a,b)=>f.sort==='speed'?b.speed-a.speed||monthly(a)-monthly(b):f.sort==='value'?monthly(a)/a.speed-monthly(b)/b.speed:f.sort==='total'?a.price-b.price:monthly(a)-monthly(b))}
const defaults={query:'',speed:'0',months:'12',budget:'',eligibility:'',basis:'subscription',sort:'monthly',mode:'archive'};
function decodeState(search,ids=[]){const p=new URLSearchParams(search),state={...defaults};state.query=(p.get('query')||'').slice(0,120);for(const [key,allowed] of Object.entries({speed:['0','50','100','150','200','300','400','500','600'],months:['0','1','3','6','12','24'],eligibility:['','new','renewal','unspecified'],basis:['','subscription','new connection total'],sort:['monthly','total','speed','value'],mode:['archive','verified']})){if(p.has(key)&&allowed.includes(p.get(key)))state[key]=p.get(key)}const b=p.get('budget');if(b!==null&&b!==''&&Number.isFinite(Number(b))&&Number(b)>=0&&Number(b)<=1e9)state.budget=b;const permitted=new Set(ids);state.selected=[...new Set((p.get('selected')||'').split(',').filter(x=>permitted.has(x)))].slice(0,4);return state}
function encodeState(state){const p=new URLSearchParams();for(const key of Object.keys(defaults))if(state[key]!=null&&state[key]!==defaults[key])p.set(key,state[key]);if(state.selected?.length)p.set('selected',state.selected.slice(0,4).join(','));return p.toString()?'?'+p.toString():''}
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
return {monthly,ownership,filter,decodeState,encodeState,defaults,connectionCost,matchRenewal};});
