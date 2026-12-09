'use strict';
const area=document.getElementById('area'),rows=document.getElementById('coverageRows'),status=document.getElementById('coverageStatus'),D=window.NetKhojDiscovery;
const providers=[...new Map([...window.DATA.providers,...(window.NETKHOJ_PUBLISHED?.providers||[])].map(p=>[p.name,p])).values()];
const picker=D.createDistrictPicker(area,render,{providers});
function render(){
 const district=picker.value;
 const leads=district?D.regionalMatches(providers,district):[];
 const result=district?leads.sort((a,b)=>Number(b.kind==='area')-Number(a.kind==='area')||a.provider.localeCompare(b.provider)):providers.map(p=>({provider:p.name,kind:'directory',source:p.source,note:'Choose a district to filter service evidence.'}));
 const areaCount=leads.filter(x=>x.kind==='area').length;
 status.textContent=district?areaCount+' documented district service leads · '+(leads.length-areaCount)+' branch-only leads; confirm exact address.':'Choose one of the documented districts to filter providers.';
 rows.replaceChildren();
 for(const p of result){const card=document.createElement('cds-tile');card.className='coverage-tile';const label=document.createElement('p');label.className='eyebrow';label.textContent=p.kind==='area'?'District service lead':p.kind==='branch'?'Branch only — service unconfirmed':'ISP directory';const title=document.createElement('h2'),link=document.createElement('a');link.href='/providers/'+D.slug(p.provider)+'/';link.textContent=p.provider;title.append(link);const note=document.createElement('p');note.textContent=p.note||'Confirm service at your address.';card.append(label,title,note);if(/^https?:\/\//.test(p.source||'')){const evidence=document.createElement('a');evidence.href=p.source;evidence.target='_blank';evidence.rel='noopener noreferrer';evidence.textContent='Source';card.append(evidence)}rows.append(card)}
}
picker.set('');render();
