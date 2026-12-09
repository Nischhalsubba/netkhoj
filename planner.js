'use strict';
window.addEventListener('DOMContentLoaded',async()=>{
 const $=id=>document.getElementById(id),D=window.NetKhojDiscovery,C=window.NetKhoj;
 await Promise.all(['cds-combo-box','cds-select','cds-button','cds-number-input'].map(x=>customElements.whenDefined(x)));
 const providers=[...new Map([...(window.DATA?.providers||[]),...(window.NETKHOJ_PUBLISHED?.providers||[])].map(p=>[p.name,p])).values()],offers=[...(window.DATA?.offers||[]),...(window.NETKHOJ_PUBLISHED?.offers||[])];
 const picker=D.createDistrictPicker($('plannerDistrict'),render,{allNepal:true,providers});
 picker.set('');
 const districtNames=new Map((globalThis.NetKhojGeography?.rows||[]).map(r=>[r.district+' district',r.districtNe]));for(const item of $('plannerDistrict').querySelectorAll('cds-combo-box-item')){const nepali=districtNames.get(item.getAttribute('value'));if(nepali)item.textContent+=' / '+nepali;}const originalFilter=$('plannerDistrict').shouldFilterItem;$('plannerDistrict').shouldFilterItem=args=>originalFilter(args)||String(districtNames.get(args.item?.getAttribute('value'))||'').includes(String(args.inputValue||''));
 function render(){
  const raw=String($('plannerBudget').value??'').trim(),budget=raw===''?null:Number(raw),speed=Number($('plannerSpeed').value),basis=$('plannerBasis').value;
  $('plannerResults').replaceChildren();
  if((budget!==null&&(!Number.isFinite(budget)||budget<0))||!Number.isFinite(speed)||speed<=0){$('plannerStatus').textContent='Enter a valid nonnegative budget and speed.';return}
  const district=picker.value,allowed=new Set(D.regionalMatches(providers,district).filter(x=>x.kind==='area').map(x=>x.provider));
  const rows=C.filter(offers.filter(o=>!district||allowed.has(o.isp)),{minSpeed:speed,budget,budgetBasis:'monthly',basis,sort:'monthly'});
  const groups=C.providerChoices(rows,{},'monthly',true);
  $('plannerStatus').textContent=groups.length+' matching providers with documented amounts. Showing up to 10; prices are not verified current offers.';
  if(!groups.length){$('plannerStatus').textContent='No matching documented plans. Try a higher budget or another speed or price basis. Unknown prices are not zero.';return}
  for(const g of groups.slice(0,10)){
   const o=g.current,tile=document.createElement('cds-tile');tile.className='planner-result';
   const h=document.createElement('h3');h.textContent=o.isp+' · '+o.speed+' Mbps';
   const text=document.createElement('p');text.textContent='NPR '+C.monthly(o).toLocaleString('en-NP',{maximumFractionDigits:2})+' / mo equivalent · '+o.months+' month(s) · '+o.basis;
   const evidence=document.createElement('p');evidence.textContent=o.status+' · '+(o.freshness==='historical-provider-reference'?'older source; current price not confirmed':'confirm current tax, fees and eligibility');
   const a=document.createElement('a');a.href='/'+C.encodeState({...C.defaults,mode:'research',region:district,provider:o.isp,selected:[o.id]})+'#compare';a.textContent='Compare this plan';tile.append(h,text,evidence,a);$('plannerResults').append(tile);
  }
 }
 $('plannerRun').addEventListener('click',render);
 const key='netkhoj.favorite.providers.v1',known=new Set(providers.map(p=>p.name));let favorites=new Set();
 try{const x=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(x))favorites=new Set(x.filter(n=>known.has(n)))}catch{}
 for(const p of providers.slice().sort((a,b)=>a.name.localeCompare(b.name))){const x=document.createElement('cds-select-item');x.setAttribute('value',p.name);x.textContent=p.name;$('favoriteProvider').append(x)}
 for(const item of $('favoriteProvider').querySelectorAll('cds-select-item'))$('reportProvider').append(item.cloneNode(true));if(providers.length){const name=providers.slice().sort((a,b)=>a.name.localeCompare(b.name))[0].name;$('favoriteProvider').value=name;$('reportProvider').value=name;}
 $('reportDraft').addEventListener('click',()=>{const provider=$('reportProvider').value,district=picker.value,type=$('reportType').value;if(!known.has(provider)||!district||!['coverage-question','outage','service-available'].includes(type)){$('reportStatus').textContent='Choose a provider, district and report type.';return}const draft={provider,district,type,preparedAt:new Date().toISOString(),status:'unsubmitted user report draft; not verified'};const url=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='netkhoj-report-draft.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('reportStatus').textContent='Draft exported locally. No report has been sent.'});
 function showFavorites(){const box=$('favoriteList');box.replaceChildren();if(!favorites.size){box.textContent='No favorites saved.';return}const ul=document.createElement('ul');for(const name of [...favorites].sort()){const li=document.createElement('li'),a=document.createElement('a');a.href='/providers/'+D.slug(name)+'/';a.textContent=name;li.append(a);ul.append(li)}box.append(ul)}
 $('favoriteToggle').addEventListener('click',()=>{const name=$('favoriteProvider').value;if(!known.has(name))return;favorites.has(name)?favorites.delete(name):favorites.add(name);try{localStorage.setItem(key,JSON.stringify([...favorites]));$('favoriteStatus').textContent=favorites.has(name)?'Favorite saved.':'Favorite removed.'}catch{$('favoriteStatus').textContent='Browser storage unavailable; change applies to this session only.'}showFavorites()});showFavorites();render();
});
