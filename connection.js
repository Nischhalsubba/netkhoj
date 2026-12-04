(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NetKhojConnection=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 function mbps(bytes,ms){return Number.isFinite(bytes)&&bytes>0&&Number.isFinite(ms)&&ms>0?bytes*8/(ms*1000):null}
 function median(values){if(!Array.isArray(values)||!values.length||values.some(n=>!Number.isFinite(n)||n<0))return null;const sorted=[...values].sort((a,b)=>a-b),i=Math.floor(sorted.length/2);return sorted.length%2?sorted[i]:(sorted[i-1]+sorted[i])/2}
 return {mbps,median};
});
