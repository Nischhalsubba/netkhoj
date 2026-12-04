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
 async function loadAlerts(){const d=await api('alerts');$('alertStatus').textContent=d.enabled?'Notifications enabled · '+d.notifications.length+' recent changes.':'Notifications disabled.';const list=$('alertRows');list.replaceChildren();for(const n of d.notifications){const li=document.createElement('li');li.textContent=n.provider+' · NPR '+n.old_price.toLocaleString('en-NP')+' → NPR '+n.new_price.toLocaleString('en-NP')+' · '+new Date(n.created_at).toLocaleDateString();list.append(li)}}
 $('loadAlerts').onclick=()=>action(loadAlerts);
 $('enableAlerts').onclick=()=>action(async()=>{if(!confirm('Enable private in-app notifications for synced verified offers?'))return;await api('alert-preference',{enabled:true,confirmed:true});await loadAlerts()});
 $('disableAlerts').onclick=()=>action(async()=>{if(!confirm('Disable notifications and clear the inbox?'))return;await api('alert-preference',{enabled:false});await loadAlerts()});
 $('deleteAccount').onclick=()=>action(async()=>{if(!confirm('Delete synchronized comparisons and all NetKhoj reviews? This cannot be undone.'))return;await api('delete',{confirmed:true});await load();$('alertRows').replaceChildren();$('alertStatus').textContent='Notifications disabled.';status('NetKhoj account data deleted. Local items are unchanged.')});
 action(load);
})();
