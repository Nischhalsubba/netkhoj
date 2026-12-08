'use strict';
(function(){
 const $=id=>document.getElementById(id),C=window.NetKhojConnection;let running=null;
 const fmt=(v,unit)=>v===null?'Unavailable':v.toLocaleString('en-NP',{maximumFractionDigits:1})+' '+unit;
 function reset(){for(const id of ['latency','download','upload'])$(id).textContent='Not measured'}
 async function measure(){
  if(running||!$('consent').checked)return;const controller=new AbortController();running=controller;$('startTest').disabled=true;$('stopTest').disabled=false;reset();
  const timeout=setTimeout(()=>controller.abort(),45000);const status=s=>$('testStatus').textContent=s;
  const request=async(action,init={})=>{const start=performance.now(),r=await fetch('/api/connection/'+action,{...init,cache:'no-store',signal:controller.signal,redirect:'error'});if(!r.ok)throw Error('Connection test unavailable');return {r,start}};
  try{
   status('Measuring round-trip time…');const samples=[];for(let i=0;i<3;i++){const {r,start}=await request('ping');if(r.status!==204)throw Error('Unexpected response');await r.arrayBuffer();samples.push(performance.now()-start)}
   $('latency').textContent=fmt(C.median(samples),'ms');
   status('Measuring a 1 MiB download…');const d=await request('download');if(d.r.headers.get('content-type')!=='application/octet-stream')throw Error('Unexpected response');const bytes=(await d.r.arrayBuffer()).byteLength;if(bytes!==1048576)throw Error('Incomplete download');$('download').textContent=fmt(C.mbps(bytes,performance.now()-d.start),'Mbps');
   status('Measuring a 256 KiB upload…');const upload=new Uint8Array(262144);for(let i=0;i<upload.length;i+=65536)crypto.getRandomValues(upload.subarray(i,i+65536));const u=await request('upload',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:upload});const result=await u.r.json();if(result.bytes!==upload.length)throw Error('Incomplete upload');$('upload').textContent=fmt(C.mbps(result.bytes,performance.now()-u.start),'Mbps');
   status('Test complete. These short-transfer estimates are not an ISP speed guarantee.');
  }catch{reset();status(controller.signal.aborted?'Test stopped or timed out. No complete result.':'Connection test unavailable. It may be disabled or the connection failed.')}
  finally{clearTimeout(timeout);running=null;$('startTest').disabled=!$('consent').checked;$('stopTest').disabled=true}
 }
 $('consent').addEventListener('cds-checkbox-changed',()=>{if(!$('consent').checked&&running)running.abort();$('startTest').disabled=!!running||!$('consent').checked});$('startTest').onclick=measure;$('stopTest').onclick=()=>running?.abort();
})();
