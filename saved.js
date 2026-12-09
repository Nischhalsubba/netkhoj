(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NetKhojSaved=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const validPrice=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=9999999999.99;
const text=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const date=s=>typeof s==='string'&&Number.isFinite(Date.parse(s));
const identity=o=>JSON.stringify([o.isp,o.speed,o.variant,o.months,o.eligibility,o.basis]);
function validOffer(o,mode){
 if(mode==='research')return validOffer(o,'archive')||validOffer(o,'published');
 return o&&text(o.id,100)&&text(o.isp,160)&&Number.isInteger(o.speed)&&o.speed>0&&text(o.variant,160)&&Number.isInteger(o.months)&&o.months>0&&['new','renewal','unspecified'].includes(o.eligibility)&&(mode==='published'?o.basis==='posted price':['subscription','new connection total'].includes(o.basis))&&validPrice(o.price)&&(mode==='verified'?o.status==='verified'&&date(o.verified_at):mode==='published'?o.status==='published reference'&&o.verified_at==null:['archived','archived calculated'].includes(o.status));
}
function createSaved({name,offers,mode,query,id,now}){
 if(!text(name,80)||!text(id,80)||!date(now)||!['archive','verified','published','research'].includes(mode)||!Array.isArray(offers)||offers.length<1||offers.length>4||new Set(offers.map(o=>o?.id)).size!==offers.length||!offers.every(o=>validOffer(o,mode)))throw Error('Invalid saved comparison');
 const q=typeof query==='string'&&query.startsWith('?')&&query.length<=2048?query:'';
 return {id,name:name.trim(),mode,query:q,savedAt:now,offers:offers.map(o=>({id:o.id,isp:o.isp,speed:o.speed,variant:o.variant,months:o.months,eligibility:o.eligibility,basis:o.basis,price:o.price,status:o.status,verified_at:o.verified_at??null}))};
}
function parseSaved(raw){
 try{if(typeof raw!=='string'||raw.length>150000)return [];const arr=JSON.parse(raw);if(!Array.isArray(arr))return [];const out=[],ids=new Set();for(const r of arr){if(out.length===20)break;try{const item=createSaved({...r,now:r.savedAt});if(!ids.has(item.id)){out.push(item);ids.add(item.id)}}catch{}}return out}catch{return []}
}
function compareSaved(offer,current,available){
 const result=(status,current=null,delta=null)=>({status,current,delta});
 if(!available)return result('unavailable');
 if(!offer||offer.status!=='verified'||!validOffer(offer,'verified'))return result('historical-reference');
 if(offer.eligibility==='unspecified')return result('not-listed');
 const matches=Array.isArray(current)?current.filter(o=>validOffer(o,'verified')&&identity(o)===identity(offer)&&Date.parse(o.verified_at)>=Date.parse(offer.verified_at)):[];
 if(!matches.length)return result('not-listed');
 if(matches.length!==1)return result('ambiguous');
 const next=matches[0],delta=Math.round((next.price-offer.price)*100)/100;
 return result(delta<0?'decreased':delta>0?'increased':'unchanged',next,delta);
}
return {createSaved,parseSaved,compareSaved,identity};
});
