'use strict';
(function(){
 const $=id=>document.getElementById(id),S=window.NetKhojSaved,key='netkhoj.saved.v1';let state=null,busy=false;
 const status=s=>$('accountStatus').textContent=s;
 for(const p of window.DATA.providers){const o=document.createElement('option');o.value=p.name;o.textContent=p.name;$('provider').append(o)}
 async function api(action,body){const r=await fetch('/api/account/'+action,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json','X-NetKhoj-Action':'account'},body:JSON.stringify(body),cache:'no-store'});if(!r.ok)throw Error(r.status===409?'Account changed. Refresh before uploading.':r.status===403?'Sign-in required or customer access is not configured.':'Account service unavailable or request rejected.');return r.json()}
 async function load(){state=await api('profile');$('cloudCount').textContent=state.comparisons.length+' comparisons stored in this account · revision '+state.revision;$('accountWorkspace').hidden=false;status('Account loaded.')}
 async function action(fn){if(busy)return;busy=true;const buttons=[...$('accountWorkspace').querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);try{await fn()}catch(e){status(e.message)}finally{busy=false;buttons.forEach(b=>b.disabled=false)}}
 $('refreshAccount').onclick=()=>action(load);
 $('uploadSaved').onclick=()=>action(async()=>{if(!state||!confirm('Replace the account saved list with this device list?'))return;const raw=localStorage.getItem(key);let local=[];if(raw!==null){const parsed=JSON.parse(raw);local=S.parseSaved(raw);if(!Array.isArray(parsed)||local.length!==parsed.length)throw Error('Local saved list is invalid; upload cancelled.')}await api('save',{revision:state.revision,comparisons:local});await load();status('Device list uploaded.')});
 $('downloadSaved').onclick=()=>action(async()=>{if(!confirm('Replace this device saved list with the latest account list?'))return;await load();localStorage.setItem(key,JSON.stringify(state.comparisons));status('Account list downloaded. Open saved comparisons to view it.')});
 $('reviewForm').onsubmit=e=>{e.preventDefault();action(async()=>{const f=Object.fromEntries(new FormData(e.target));await api('review',{...f,rating:Number(f.rating),confirmed:f.confirmed==='on'});e.target.reset();status('Review submitted for moderation. It is not public yet.')})};
 $('deleteAccount').onclick=()=>action(async()=>{if(!confirm('Delete synchronized comparisons and all NetKhoj reviews? This cannot be undone.'))return;await api('delete',{confirmed:true});await load();status('NetKhoj account data deleted. Local items are unchanged.')});
 action(load);
})();
