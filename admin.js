'use strict';
const $=id=>document.getElementById(id);let offset=0,next=null,accessEpoch=0,authenticated=false,checkingAccess=false;const status=s=>$('status').textContent=s;
function clearAdminState(){
 const hadFocus=$('workspace').contains(document.activeElement);
 accessEpoch++;authenticated=false;offset=0;next=null;
 $('workspace').hidden=true;$('rows').replaceChildren();$('moderationRows').replaceChildren();
 $('moderationStatus').textContent='';$('communityModerateRows')?.replaceChildren();if($('communityModerateStatus'))$('communityModerateStatus').textContent='';$('selected').textContent='';$('draft').reset();$('review').reset();
 $('reviewSection').hidden=true;$('checklistStatus').textContent='';$('more').hidden=true;$('session').textContent='Not signed in';
 $('retryAdmin').hidden=false;$('retryAdmin').disabled=false;
 if(hadFocus)$('retryAdmin').focus();
}
async function api(path,data){
 const epoch=accessEpoch;
 if(path!=='session'&&!authenticated)throw Error('Access denied or not configured.');
 const r=await fetch('/api/admin/'+path,{method:data?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:data?{'Content-Type':'application/json','X-NetKhoj-Action':'review'}:{Accept:'application/json'},body:data?JSON.stringify(data):undefined});
 if(epoch!==accessEpoch)throw Error('Access changed; retry sign-in.');
 if(r.status===401||r.status===403){clearAdminState();status('Access denied or not configured.');throw Error('Access denied or not configured.')}
 if(!r.ok)throw Error(r.status===503?'Admin database unavailable.':'Request rejected. Check evidence and try again.');
 const result=await r.json();
 if(epoch!==accessEpoch)throw Error('Access changed; retry sign-in.');
 return result;
}
window.NetKhojAdminRequest=api;
const cell=(tr,v)=>{const td=document.createElement('cds-table-cell');td.textContent=v??'Unavailable';tr.append(td);return td};
function choose(o){const f=$('review');f.reset();$('checklistStatus').textContent='';f.elements.seedKey.value=o.seed_key;f.querySelector('[name="amount"]').value=o.amount??'';f.querySelector('[name="source"]').value=o.source;$('selected').textContent=o.provider+' · '+o.speed+' Mbps · '+o.months+' months · '+o.eligibility+' · '+o.basis;$('reviewSection').hidden=false;f.querySelector('[name="amount"]').focus()}
async function load(){status('Loading review queue…');$('refresh').disabled=true;$('more').disabled=true;try{const d=await api('offers?offset='+offset);const rows=$('rows');rows.replaceChildren();for(const o of d.offers){const tr=document.createElement('cds-table-row');cell(tr,o.provider+' / '+o.speed+' Mbps / '+o.variant);cell(tr,o.months);cell(tr,o.amount);cell(tr,o.eligibility+' / '+o.basis);cell(tr,o.status);const td=cell(tr,'');const b=document.createElement('cds-button');b.type='button';b.kind='tertiary';b.size='md';b.textContent=o.eligibility==='unspecified'?'Eligibility unknown':'Review';b.disabled=o.eligibility==='unspecified';b.addEventListener('click',()=>choose(o));td.append(b);rows.append(tr)}next=d.nextOffset;$('more').hidden=next===null;status(d.offers.length?d.offers.length+(d.offers.length===1?' record loaded.':' records loaded.'):'No review records on this page.');return true}catch(e){if(authenticated)status(e.message);return false}finally{$('refresh').disabled=false;$('more').disabled=false}}
const reviewChecks=()=>[...$('review').querySelectorAll('[data-review-check]')];function clearChecklistMessage(){$('checklistStatus').textContent=''}for(const c of reviewChecks())c.addEventListener('cds-checkbox-changed',clearChecklistMessage);$('validateChecklist').onclick=()=>{const missing=reviewChecks().find(c=>!c.checked);$('checklistStatus').textContent=missing?'Review incomplete — acknowledge every criterion.':'Checklist complete. Confirm the actual offer evidence and publication separately.';if(missing)missing.focus()};$('resetChecklist').onclick=()=>{for(const c of reviewChecks())c.checked=false;$('checklistStatus').textContent='Acknowledgments reset.'};
function formData(form){return window.NetKhojForms.data(form)}
function submit(form,action,transform){form.addEventListener('submit',async e=>{e.preventDefault();const button=form.querySelector('[data-submit-form]');button.disabled=true;try{const d=transform(formData(form));await api(action,d);form.reset();$('checklistStatus').textContent='';$('reviewSection').hidden=true;offset=0;if(await load())status(action==='drafts'?'Unpublished draft saved.':'Verified revision published.')}catch(e){if(authenticated)status(e.message)}finally{button.disabled=false}})}
submit($('draft'),'drafts',d=>({...d,speed:Number(d.speed),months:Number(d.months),amount:d.amount===''?null:Number(d.amount)}));
submit($('review'),'publish',d=>({...d,amount:Number(d.amount),verifiedAt:new Date(d.verifiedAt).toISOString(),expiresAt:d.expiresAt?new Date(d.expiresAt).toISOString():null,confirmed:d.confirmed==='on'}));
$('refresh').onclick=()=>{offset=0;load()};$('more').onclick=()=>{if(next!==null){offset=next;load()}};$('cancel').onclick=()=>{$('review').reset();clearChecklistMessage();$('reviewSection').hidden=true;$('refresh').focus()};
async function startAdmin(){if(checkingAccess)return;checkingAccess=true;const retryFocused=document.activeElement===$('retryAdmin');$('retryAdmin').disabled=true;try{const session=await api('session');authenticated=true;$('session').textContent=session.email;$('workspace').hidden=false;$('retryAdmin').hidden=true;const loaded=await load();if(loaded&&retryFocused)$('refresh').focus()}catch(e){clearAdminState();status(e.message)}finally{checkingAccess=false;$('retryAdmin').disabled=false}}
$('retryAdmin').onclick=startAdmin;
startAdmin();
