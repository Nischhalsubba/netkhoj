(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NetKhoj=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
function monthly(o){return valid(o.price)&&valid(o.months)&&o.months>0?o.price/o.months:null}
function ownership(first,renewal,years){return valid(first)&&Number.isInteger(years)&&years>=1&&(years===1||valid(renewal))?first+(years-1)*(renewal??0):null}
function filter(offers,f={}){return offers.filter(o=>valid(o.price)&&Number.isInteger(o.speed)&&o.speed>0&&Number.isInteger(o.months)&&o.months>0&&(!f.minSpeed||o.speed>=f.minSpeed)&&(!f.months||o.months===f.months)&&(f.budget==null||(valid(f.budget)&&o.price<=f.budget))&&(!f.basis||o.basis===f.basis)&&(!f.eligibility||o.eligibility===f.eligibility)&&(!f.query||o.isp.toLowerCase().includes(f.query.trim().toLowerCase()))).sort((a,b)=>f.sort==='speed'?b.speed-a.speed||monthly(a)-monthly(b):f.sort==='value'?monthly(a)/a.speed-monthly(b)/b.speed:f.sort==='total'?a.price-b.price:monthly(a)-monthly(b))}
return {monthly,ownership,filter};});
