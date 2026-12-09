'use strict';
(function(){
 const S=window.NetKhojSaved,C=window.NetKhoj,key='netkhoj.saved.v1',by=id=>document.getElementById(id),money=v=>'NPR '+v.toLocaleString('en-NP',{maximumFractionDigits:2});
 const list=by('savedList'),status=by('savedStatus');let entries=[],storageOK=true,current=null,checked=false,checking=false;
 try{entries=S.parseSaved(localStorage.getItem(key)||'[]')}catch{storageOK=false;status.textContent='Browser storage unavailable. Saving is disabled.'}
 const el=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node};
 function persist(next){if(!storageOK)return false;try{localStorage.setItem(key,JSON.stringify(next));entries=next;return true}catch{status.textContent='Could not save changes in this browser.';return false}}
 const labels={decreased:'Verified price decreased',increased:'Verified price increased',unchanged:'Verified price unchanged','historical-reference':'Historical reference only','not-listed':'No comparable verified offer',ambiguous:'Multiple matching offers; review manually',unavailable:'Verified catalog unavailable'};
 function render(){
  list.replaceChildren();if(!entries.length){list.append(el('p','No saved comparisons yet. Select one to four offers for an account-compatible saved snapshot, name it and save it.'));return}
  for(const entry of entries){
   const card=el('article');card.className='saved-card';const h=el('h3',entry.name);card.append(h,el('p',(entry.mode==='archive'?'Archived reference':entry.mode==='published'?'Published price reference':entry.mode==='research'?'Mixed research evidence':'Verified snapshot')+' · Saved '+new Date(entry.savedAt).toLocaleDateString()));
   const rows=el('ul');for(const offer of entry.offers){const line=el('li');line.append(el('span',offer.isp+' · '+offer.speed+' Mbps · '+offer.months+' months · '+offer.eligibility+' · '+offer.basis+' — '+money(offer.price)));
    if(checked){const r=S.compareSaved(offer,current,current!==null),note=el('p',labels[r.status]+(r.current?' — '+money(r.current.price)+(r.delta!==0?' ('+(r.delta>0?'+':'−')+money(Math.abs(r.delta))+')':''):''));note.className='muted';line.append(note)}rows.append(line)}
   card.append(rows);const actions=el('div');actions.className='saved-actions';const open=el('a','Open saved comparison');const params=new URLSearchParams(entry.query);params.set('mode',entry.mode);params.set('selected',entry.offers.map(o=>o.id).join(','));open.href=location.pathname+'?'+params.toString()+'#compare';const del=el('cds-button','Remove');del.type='button';del.kind='tertiary';del.size='md';del.setAttribute('aria-label','Remove saved comparison '+entry.name);del.onclick=()=>{if(persist(entries.filter(x=>x.id!==entry.id))){render();status.textContent='Saved comparison removed.';by('saveComparison').focus()}};actions.append(open,del);card.append(actions);list.append(card);
  }
 }
 function save(){if(!storageOK){status.textContent='Browser storage unavailable.';return}if(entries.length>=20){status.textContent='You can save up to 20 comparisons. Remove one first.';return}
  try{const snapshot=window.NetKhojSnapshot();const name=by('savedName').value;const entry=S.createSaved({name,offers:snapshot.offers,mode:snapshot.mode,query:C.encodeState(snapshot.state),id:crypto.randomUUID(),now:new Date().toISOString()});if(persist([entry,...entries])){by('savedName').value='';render();status.textContent='Comparison saved on this device.'}}catch{status.textContent='Select one to four offers and enter a comparison name.'}
 }
 async function check(){if(checking)return;checking=true;const button=by('checkPrices');button.disabled=true;status.textContent='Checking the verified catalog…';
  try{const all=[];let offset=0,pages=0;const seen=new Set();do{if(seen.has(offset)||++pages>20)throw Error('Incomplete catalog');seen.add(offset);const r=await fetch('/api/catalog?limit=100&offset='+offset,{headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Catalog unavailable');const d=await r.json();if(d.source!=='verified'||!Array.isArray(d.offers)||!(d.nextOffset===null||(Number.isInteger(d.nextOffset)&&d.nextOffset>offset)))throw Error('Invalid catalog');all.push(...d.offers);offset=d.nextOffset}while(offset!==null);current=all;status.textContent='Verified catalog checked. Results compare exact plan terms only.'}
  catch{current=null;status.textContent='Verified catalog unavailable. No price change can be confirmed.'}
  finally{checked=true;checking=false;button.disabled=false;render()}
 }
 by('saveComparison').disabled=!storageOK;by('saveComparison').addEventListener('click',save);by('checkPrices').addEventListener('click',check);render();
})();
