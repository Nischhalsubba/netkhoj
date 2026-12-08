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
// Preserve source line numbers after removing empty lines.
const entries=(ls,from=0,to=ls.length)=>ls.slice(from,to).map((v,i)=>({v,line:from+i+1})).filter(x=>x.v);
function field(items,label){
 const i=items.map((x,i)=>x.v===label?i:-1).filter(i=>i>=0);
 return i.length===1?items[i[0]+1]:undefined;
}
const rupees=x=>positive(/^Rs\.\s*([\d,.]+)$/.exec(x||'')?.[1]);
function techminds(lines){
 const s=section(lines,/^Plan charges$/,/^One time setup charges$/);
 if(!s)return [];
 const head=entries(lines,0,s.from-1),h=head.findIndex(x=>x.v==='Standard Broadband Offer TMN 100 Mbps for 1 Month Internet Only');
 if(h<1||head[h-1].v!=='Residential Internet plan'||head[h+2]?.v!=='TMN 100 Mbps'||head[h+3]?.v!=='For 1 Month')return [];
 const items=entries(lines,s.from,s.to),price=field(items,'Internet price'),n=rupees(price?.v);
 if(n===null||n!==rupees(head[h+1]?.v)||field(items,'Internet speed')?.v!=='TMN 100 Mbps'||field(items,'Duration')?.v!=='1 Month')return [];
 return [row('TechMinds',100,1,n,'Standard Internet Only',null,price.line,'unspecified','subscription')];
}
function nextgeekers(lines){
 const s=section(lines,/^Internet Plans$/,/^All prices are exclusive of TSC and 13% VAT\. Residential plans are for normal household use and are subject to our Fair Usage Policy \(FUP\)\.$/);
 if(!s)return [];
 const items=entries(lines,s.from,s.to),out=[],speeds=new Set([20,25,30,35,40,50,60,70,100]);
 for(let i=2;i<items.length-1;i++){
  const m=/^NPR ([\d,.]+) \/month$/.exec(items[i].v);if(!m)continue;
  const speed=Number(/^(\d+) Mbps$/.exec(items[i-1].v)?.[1]),annual=/^or NPR ([\d,.]+)\/year — 2 months free$/.exec(items[i+1].v),month=positive(m[1]),year=positive(annual?.[1]);
  if(!speeds.has(speed)||items[i-2].v!==items[i-1].v||month===null||year===null||Math.abs(year-month*10)>0.011)return [];
  const end=items.findIndex((x,j)=>j>i&&/^Choose \d+ Mbps Full plan details →$/.test(x.v));
  if(end<0||items[end].v!=='Choose '+speed+' Mbps Full plan details →'||!items.slice(i+2,end).some(x=>x.v===speed+' Mbps Fiber Speed')||!items.slice(i+2,end).some(x=>x.v==='Monthly / Quarterly / Half-yearly / Yearly Billing')||items.slice(i+2,end).some(x=>/^NPR .*\/month$/.test(x.v)))return [];
  out.push(row('Next Geekers',speed,1,month,'Residential fiber','TSC and VAT excluded',items[i].line,'unspecified','subscription'),row('Next Geekers',speed,12,year,'Residential fiber','TSC and VAT excluded',items[i+1].line,'unspecified','subscription'));
  i=end;
 }
 return dedup(out);
}
function arrownet(lines){
 const s=section(lines,/^Plan Charges & Duration$/,/^One Time Setup Charges$/);
 if(!s||!lines.slice(0,s.from).includes('Arrownet Home Ultra 155Mbps')||!lines.slice(0,s.from).includes('155Mbps'))return [];
 const items=entries(lines,s.from,s.to),split=items.findIndex(x=>x.v==='Internet Speed');
 if(split<0)return [];
 const tail=items.slice(split),out=[];
 if(field(tail,'Internet Speed')?.v!=='155Mbps'||field(tail,'Duration')?.v!=='12 Months')return [];
 const rates=items.slice(0,split).filter(x=>x.v!=='Best Value');
 if(rates.length!==9)return [];
 for(let i=0;i<3;i++){
  const term=[1,3,12][i],n=rupees(rates[i*3+1].v);
  if(rates[i*3].v!==term+' Months'||rates[i*3+2].v!=='Incl. VAT'||n===null)return [];
  out.push(row('Arrownet',155,term,n,'Home Ultra','tax inclusive',rates[i*3+1].line,'unspecified','subscription'));
 }
 if(rupees(field(tail,'Total Price')?.v)!==out[2].amount)return [];
 return out;
}
function izone(lines){
 const s=section(lines,/^Select Package \* \[Select\]$/,/^Full Name \* \[Input: Enter your full name\]$/);
 if(!s)return [];
 const items=entries(lines,s.from,s.to),out=[],names=['Starter','Best Value','Pro','Ultra'];
 if(items.length!==5||items[0].v!==items[1].v)return [];
 for(let i=0;i<4;i++){
  const item=items[i+1],m=/^(Starter|Best Value|Pro|Ultra) – (\d+) Mbps – Rs ([\d,.]+)\/year$/.exec(item.v),n=positive(m?.[3]);
  if(m?.[1]!==names[i]||Number(m?.[2])!==(i+1)*100||n===null)return [];
  out.push(row('iZone',(i+1)*100,12,n,names[i],null,item.line));
 }
 return out;
}
function chitrawan(lines){
 const s=section(lines,/^Choose Your Perfect Plan$/,/^CONTACT US$/);
 if(!s)return [];
 const out=[];
 for(const {items} of cards(s,/^NETTV \(Extra Charge\)$/)){
  const a=items.map(x=>x.v),speed=Number(a[1]),n=rupees(a[3]);
  if(![200,300].includes(speed)||a[2]!=='Mbps'||a[4]!=='for 1 Year'||n===null||!['No FUP Caps','Free installation','Free drop wire','Free Router','Unlimited Data'].every(x=>a.includes(x))||a.slice(4).some(x=>/^Rs\./.test(x)))return [];
  out.push(row('Chitrawan Unique Net',speed,12,n,'Internet; NETTV extra',null,items[3].line));
 }
 return out.length===2?dedup(out):[];
}
function dishhome(lines){
 const s=section(lines,/^300 Mbps Internet$/,/^Experience it with us\.$/);
 if(!s)return [];
 const items=entries(lines,s.from,s.to).map(x=>({...x,v:x.v.replace(/^Image: tick\s*/, '')})).filter(x=>x.v);
 if(items[0]?.v!=='Upgrade to DishHome Internet 300 Mbps'||items[2]?.v!=='Price excluding VAT.'||items.filter(x=>x.v==='Speed: 300 Mbps').length!==1)return [];
 const m=/^\^\{Rs\. \} ([\d,.]+)\*_\{ 6 Months\}$/.exec(items[1]?.v||''),n=positive(m?.[1]);
 if(n===null)return [];
 const labels=['Internet Charge','Router Rental Charge','Router Refundable Deposit','Drop Wire Charge','Television Charge','TV STB Charge'];
 let sum=0;
 for(const label of labels){
  const found=items.filter(x=>x.v.startsWith(label+': Rs. '));
  if(found.length!==1)return [];
  const v=found[0].v.slice((label+': Rs. ').length),charge=v==='0'||v==='0.00'?0:positive(v);
  if(charge===null||(label==='Internet Charge'&&charge<=0))return [];
  sum+=charge;
 }
 if(Math.abs(sum-n)>0.001)return [];
 return [row('DishHome',300,6,n,'Internet; listed charge subtotal','VAT excluded',items[1].line)];
}
const parsers=new Map([
 ['https://www.techminds.com.np/services/residential-plan/plan-details/100mbps-internet-only-for-1-month',techminds],
 ['https://www.nextgeekers.com.np/plans',nextgeekers],
 ['https://arrownet.com.np/package/20',arrownet],
 ['https://izone.net.np/internet-plan/',izone],
 ['https://chitrawanunique.net.np/',chitrawan],
 ['https://dishhome.com.np/internet/6326bd566853716210f00130',dishhome],
 ['https://firstlink.net.np/',firstlink],
 ['https://broadlink.com.np/broad-fiber/',broadlink],
 ['https://alishalink.com.np/',alisha],
 ['https://www.fiberworld.net.np/home-internet',fiberworld],
 ['https://pokharainternet.com.np/resident/',pokhara],
 ['https://konnectnepal.com/home-plans/',konnect]
]);
export const additionalSource=url=>parsers.has(url);
export function additionalRows(url,lines){return parsers.get(url)?.(lines.map(tidy))??[]}
