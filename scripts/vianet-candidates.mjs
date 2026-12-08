// Candidate-only parser for the inspected Vianet WiFi 6 tariff table.
export const VIANET_SOURCE='https://www.vianet.com.np/vianetwifi6/';
const variants=['Pro WiFi 6','Ultra WiFi 6','Ultra Max WiFi 6'];
const speeds=[250,400,600];
const money=s=>{const m=/^Rs\.?\s+([\d,]+(?:\.\d{1,2})?)$/i.exec(s);if(!m||!/^\d+$|^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$|^\d+\.\d{1,2}$/.test(m[1]))return null;const n=Number(m[1].replaceAll(',',''));return Number.isFinite(n)&&n>0&&n<=9999999999.99?n:null};
export function vianetRows(raw){
 const lines=raw.map(x=>x.normalize('NFKC').replace(/\s+/g,' ').trim().replace(/^#{1,6}\s+/,''));
 const cells=l=>l.split('|').map(s=>s.trim());
 const matchHeading=(l,label)=>{const c=cells(l);return c.length===2&&c[0]===''&&c[1]===label};
 const at=predicate=>lines.map((l,i)=>predicate(l)?i:-1).filter(i=>i>=0);
 const renew=at(l=>matchHeading(l,'Renewal Rate')),fresh=at(l=>matchHeading(l,'New Installation Rates'));
 const vat=at(l=>/^All prices listed below are including 13% VAT\.$/i.test(l));
 const fees=at(l=>/^One-Time-Activation charge of Rs\. [\d,]+ and Rs\. [\d,]+ deposit for WiFi 6 ONU installation is included in the charges above\.$/i.test(l));
 const terms=at(l=>/^Terms & Conditions$/i.test(l));
 if([renew,fresh,vat,fees,terms].some(a=>a.length!==1)||!(vat[0]<renew[0]&&renew[0]<fresh[0]&&fresh[0]<fees[0]&&fees[0]<terms[0]))return [];
 const tail=lines.slice(terms[0]+1);
 if(!tail.some(l=>/^(?:\d+\.\s*)?All prices listed above are including 13% VAT\.$/i.test(l))||!tail.some(l=>/^(?:\d+\.\s*)?Above mentioned plans are for residential purpose only\.$/i.test(l))||!tail.some(l=>/^(?:\d+\.\s*)?All internet package prices listed above are inclusive of Telecommunication Service Charge\b/i.test(l)))return [];
 const fee=/Rs\. ([\d,]+) and Rs\. ([\d,]+) deposit/i.exec(lines[fees[0]]);const activation=money('Rs '+fee[1]),deposit=money('Rs '+fee[2]);if(activation===null||deposit===null)return [];
 function table(start,end,eligibility){
  const section=lines.slice(start+1,end).map((line,i)=>({line,number:start+i+2})).filter(x=>x.line);
  if(section.length<4)return null;
  const v=cells(section[0].line),s=cells(section[1].line);
  if(v.length!==4||s.length!==4||v[0]!==''||s[0]!==''||variants.some((n,i)=>v[i+1]!==n||s[i+1]!==speeds[i]+' Mbps'))return null;
  const out=[];
  for(const [i,months] of [3,12].entries()){
   const r=section[i+2],c=cells(r.line);if(c.length!==4||c[0]!==months+' Months')return null;
   const values=c.slice(1).map(money);if(values.some(x=>x===null))return null;
   for(let j=0;j<3;j++)out.push({provider:'Vianet',speed:speeds[j],months,amount:values[j],variant:variants[j],eligibility,taxBasis:'tax inclusive',basis:eligibility==='renewal'?'subscription':null,evidenceLine:r.number});
  }
  // Reject extra tariff-looking rows, including repeats and unsupported terms.
  if(section.slice(4).some(x=>/^\d+\s+Months?\s*\|/i.test(x.line)))return null;
  return out;
 }
 const a=table(renew[0],fresh[0],'renewal'),b=table(fresh[0],fees[0],'new');
 if(!a||!b||a.some((r,i)=>Math.abs(b[i].amount-r.amount-activation-deposit)>0.001))return [];
 return [...a,...b];
}
