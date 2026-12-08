// Strict, offline candidate adapters. Source-specific labels are evidence gates, not a live quote.
const positive=s=>{if(typeof s!=='string'||!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(s))return null;const n=Number(s.replaceAll(',',''));return n>0&&n<=9999999999.99?n:null};
const tidy=l=>l.replace(/^(?:\*\s+|-\s+)/,'').trim();
const row=(provider,speed,months,amount,variant,taxBasis,evidenceLine,eligibility='unspecified',basis=null)=>({provider,speed,months,amount,variant,eligibility,taxBasis,basis,evidenceLine});
const unique=(ls,re)=>ls.map((l,i)=>re.test(l)?i:-1).filter(i=>i>=0);
function section(lines,start,end){const a=unique(lines,start),b=unique(lines,end);return a.length===1&&b.length===1&&a[0]<b[0]?{from:a[0]+1,to:b[0],lines}:null}
function cards(s,re){const starts=[];for(let i=s.from;i<s.to;i++)if(re.test(s.lines[i]))starts.push(i);return starts.map((i,j)=>({start:i,items:s.lines.slice(i,starts[j+1]??s.to).map((v,k)=>({v,line:i+k+1})).filter(x=>x.v)}))}
function dedup(rows){const keys=rows.map(x=>JSON.stringify([x.provider,x.speed,x.months,x.variant,x.eligibility]));return new Set(keys).size===keys.length?rows:[]}
function broadlink(lines){
 const s=section(lines,/^Broad FiberHome Plans$/i,/^Fair Usage Policy \(FUP\) is applicable on all residential plans$/i);
 if(!s||!lines.slice(s.to+1,s.to+5).some(l=>/^Above all the prices are inclusive of TSC & VAT$/i.test(l)))return [];
 const out=[],re=/^Fantastic - (\d{1,5}) Mbps$/i;
 for(const {items} of cards(s,re)){
  const a=items.map(x=>x.v),speed=Number(re.exec(a[0])[1]);if(speed<1||!a.includes('All prices listed above include 13% VAT'))return [];
  const expected=['1 Month','3 Months','12 Months','RENEW'];
  if(expected.some(x=>a.filter(l=>l===x).length!==1)||a.slice(1,8).filter((_,i)=>i%2===0).join('|')!=='1 Month|3 Months|12 Months|RENEW')return [];
  for(const [j,months] of [1,3,12,12].entries()){
   const at=2+j*2,m=/^NPR ([\d,.]+)(?: \(Effective [\d,.]+\/m\))?$/.exec(a[at]||''),n=positive(m?.[1]);
   if(n===null)return [];out.push(row('Broadlink',speed,months,n,'Fantastic','tax inclusive',items[at].line,j===3?'renewal':'unspecified',j===3?'subscription':null));
  }
  if(a.slice(9).some(l=>/^\d+\s+Months?$|^RENEW$|^NPR [\d,.]+(?: \(Effective .*\))?$/.test(l)))return [];
 }
 return dedup(out);
}
function alisha(lines){
 const s=section(lines,/^Our Exclusive Internet Plans$/i,/^Above prices subject to 13% VAT\.$/i);
 if(!s||!lines.slice(0,s.from).some(l=>/^Alisha Link Offer For Your Home and Office$/i.test(l))||!lines.slice(s.to+1,s.to+5).some(l=>/^Fair Usage Policy apply in all plans\.$/i.test(l)))return [];
 const out=[],re=/^(\d{1,5}) Mbps$/;
 for(const {items} of cards(s,re)){
  const a=items.map(x=>x.v),speed=Number(re.exec(a[0])[1]),m=/^Rs\.\s*([\d,.]+)\/Year$/i.exec(a[1]||''),n=positive(m?.[1]);
  if(speed<1||n===null||a[2]!=='1 Year'||!['Free Installation','Free Fiber Router','No Deposit','Buy Plan'].every(x=>a.includes(x))||a.slice(2).some(l=>/^Rs\./i.test(l)))return [];
  out.push(row('Alisha Link',speed,12,n,'Internet offer','VAT excluded',items[1].line));
 }
 return dedup(out);
}
function fiberworld(lines){
 const s=section(lines,/^Our Home Internet Plans$/i,/^Prices are inclusive of all taxes\. Fair Usage Policy applies\. Additional terms may apply\.$/i);
 if(!s)return [];
 const re=/^(Sweet Starter|Family Joy|Family Joy Pro|300 Express)$/,out=[];
 const expected={'Sweet Starter':50,'Family Joy':100,'Family Joy Pro':150,'300 Express':300};
 for(const {items} of cards(s,re)){
  const a=items.map(x=>x.v),speed=/^(\d{1,5}) Mbps$/.exec(a[1]||''),m=/^NPR ([\d,.]+)\/year$/i.exec(a[2]||''),n=positive(m?.[1]);
  if(Number(speed?.[1])!==expected[a[0]]||n===null||!a.includes('Select Plan')||a.slice(3).some(l=>/^NPR [\d,.]+\/year$/i.test(l)))return [];
  out.push(row('Fiberworld',Number(speed[1]),12,n,a[0],'tax inclusive',items[2].line));
 }
 return dedup(out);
}
function pokhara(lines){
 const s=section(lines,/^Pokhara Internet Residential Plans$/i,/^Upgrade With$/i);
 if(!s)return [];
 const t=unique(lines,/^Terms & Conditions$/i);
 if(t.length!==1||t[0]<s.to)return [];
 const terms=lines.slice(t[0]+1);
 if(!terms.some(l=>/^All prices are including 13% VAT\.$/i.test(l))||!terms.some(l=>/^Internet package price is inclusive of Telecommunication Service Charge and Basic Support Service charge\./i.test(l)))return [];
 const re=/^(\d{1,5}) Mbps$/,out=[];
 for(const {items} of cards(s,re)){
  const a=items.map(x=>x.v),speed=Number(re.exec(a[0])[1]),m=/^Rs\.\s*([\d,.]+)$/.exec(a[3]||''),n=positive(m?.[1]);
  if(speed<1||!['ADVANCED','POPULAR'].includes(a[1])||a[2]!=='Starting From'||n===null||a[4]!=='/ Per Year'||!a.includes(speed+' Mbps speed')||!a.includes('Inclusive of VAT')||a.slice(4).some(l=>/^Rs\./i.test(l)))return [];
  out.push({...row('Pokhara Internet',speed,12,null,'Residential starting price','tax inclusive',items[3].line),advertisedMinimumTermPayment:n});
 }
 return dedup(out);
}
function konnect(lines){
 const s=section(lines,/^OUR Home Plans$/i,/^Book Now$/i);
 if(!s)return [];
 const re=/^(\d{1,5})MBPS$/i,out=[];
 for(const {items} of cards(s,re)){
  const a=items.map(x=>x.v),speed=Number(re.exec(a[0])[1]),m=/^NRs\.\s*([\d,.]+)\/mo\.$/i.exec(a[1]||''),n=positive(m?.[1]);
  if(speed<1||n===null||a.slice(2).some(l=>/^NRs\./i.test(l)))return [];
  out.push(row('Konnect Nepal',speed,1,n,'Home internet',null,items[1].line));
 }
 return dedup(out);
}
function firstlink(lines){
 const s=section(lines,/^Home$/,/^Business$/);
 if(!s||!lines.slice(0,s.from).includes('Internet Packages')||!lines.slice(0,s.from).includes('Simple yearly packages with high-speed internet and dual-band WiFi router included.'))return [];
 const re=/^(Home Basic|Home Premium \+ IPTV)$/,out=[];
 for(const {items} of cards(s,re)){
  const a=items.map(x=>x.v),m=/^Rs\.\s*([\d,.]+)\/year$/.exec(a[1]||''),n=positive(m?.[1]);
  const basic=a[0]==='Home Basic',speed=basic?100:150;
  if(n===null||!(basic?/^100 Mbps internet package with dual-band WiFi router\./:/^150 Mbps internet with IPTV and dual-band WiFi router\./).test(a[2]||'')||a.slice(3).some(l=>/^Rs\./.test(l)))return [];
  out.push(row('Firstlink',speed,12,n,a[0],null,items[1].line));
 }
 return out.length===2?dedup(out):[];
}
const parsers=new Map([
 ['https://firstlink.net.np/',firstlink],
 ['https://broadlink.com.np/broad-fiber/',broadlink],
 ['https://alishalink.com.np/',alisha],
 ['https://www.fiberworld.net.np/home-internet',fiberworld],
 ['https://pokharainternet.com.np/resident/',pokhara],
 ['https://konnectnepal.com/home-plans/',konnect]
]);
export const additionalSource=url=>parsers.has(url);
export function additionalRows(url,lines){return parsers.get(url)?.(lines.map(tidy))??[]}
