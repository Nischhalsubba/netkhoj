import {createHash} from 'node:crypto';
import {additionalSource,additionalRows} from './additional-candidates.mjs';
import {VIANET_SOURCE,vianetRows} from './vianet-candidates.mjs';
import {open,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const NT='https://www.ntc.net.np/tariff/ftth-tariff',CG='https://cgnet.com.np/wifi-six';
const WL='https://worldlink.com.np/internet-plans/residential-broadband';
const WIFI='https://wifinepal.com.np/plan/';
const SAJILO='https://sajilonet.com.np/',NEPA='https://www.nepalink.com.np/plans.html';
const WEB='https://www.websurfer.com.np/home_package';
const MAX_BYTES=1048576;
const norm=s=>s.normalize('NFKC').replace(/\s+/g,' ').trim();
function amount(s){
 const v=s.trim().replace(/\/-$/,'').trim();
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(v))return null;
 const n=Number(v.replaceAll(',',''));return Number.isFinite(n)&&n>=0&&n<=9999999999.99?n:null;
}
function ntRows(lines){
 const heading=lines.findIndex(l=>/^(?:\d+\.\s*)?NT Fiber Internet \+ Telephone Package$/i.test(l));
 if(heading<0)return [];
 const end=lines.findIndex((l,i)=>i>heading&&/^(?:\d+\.\s*)?NT Fiber Internet \+ NTTV \+ Telephone Package$/i.test(l));
 const section=lines.slice(heading+1,end<0?undefined:end);
 const header=section.findIndex(l=>{const c=l.split('|').map(norm);return c.length===6&&/^S\.?N\.?$/i.test(c[0])&&/^FTTH Package$/i.test(c[1])&&/^1 Month \(Rs\.\)$/i.test(c[2])&&/^3 Months \(Rs\.\)$/i.test(c[3])&&/^12 Months \(Rs\.\)$/i.test(c[4])&&/^Mobile Data per Day/i.test(c[5])});
 if(header<0)return [];
 const rows=[];
 for(let i=header+1;i<section.length;i++){
  const line=section[i],c=line.split('|').map(norm);
  if(!line||/^[|\s:-]+$/.test(line))continue;
  if(!/^\d+\.?$/.test(c[0]))break;
  if(c.length!==6){if(/Existing Telephone Voice only subscribers/i.test(line))continue;return []}
  const speed=/^(\d{1,5}) Mbps$/i.exec(c[1]);
  if(!speed)return [];
  const prices=c.slice(2,5).map(amount);
  if(Number(speed[1])<=0||prices.some(x=>x===null))return [];
  for(let j=0;j<3;j++)rows.push({provider:'Nepal Telecom',speed:Number(speed[1]),months:[1,3,12][j],amount:prices[j],variant:'Internet + Telephone',eligibility:'unspecified',taxBasis:null,basis:'subscription',evidenceLine:heading+i+2});
 }
 return rows;
}
function cgRows(lines){
 const start=lines.findIndex(l=>l==='Choose Your Perfect Plan');
 if(start<0)return [];
 const context=lines.findIndex((l,i)=>i>start&&i<=start+12&&/^New connections only\s*[·•]\s*Prices include VAT$/i.test(l));
 if(context<0)return [];
 const rows=[];
 for(let i=context+1;i<lines.length;i++){
  const title=/^Wi-Fi 6\s*[·•]\s*(Internet(?: \+ (?:IPTV|TV))?)(?: Highest speed)?$/i.exec(lines[i]);
  if(!title)continue;
  const next=lines.findIndex((l,j)=>j>i&&/^Wi-Fi 6\s*[·•]/i.test(l));
  const card=lines.slice(i+1,Math.min(i+18,next<0?lines.length:next));
  const speedIndex=card.findIndex((l,j)=>/^Upload & download up to$/i.test(l)&&/^\d{1,5} Mbps$/i.test(card[j+1]||''));
  const priceIndex=card.findIndex((l,j)=>/^Price for selected term$/i.test(l)&&/^Rs\.\s+[\d,.]+\s+for\s+\d+\s+months?$/i.test(card[j+1]||''));
  if(speedIndex<0||priceIndex<0||!card.some(l=>/^Total price inclusive of VAT$/i.test(l)))return [];
  const speed=Number(card[speedIndex+1].match(/^\d+/)[0]),match=/^Rs\.\s+([\d,.]+)\s+for\s+(\d+)\s+months?$/i.exec(card[priceIndex+1]);
  const price=amount(match[1]),months=Number(match[2]);
  if(speed<=0||price===null||!Number.isInteger(months)||months<1||months>120)return [];
  rows.push({provider:'CGNet',speed,months,amount:price,variant:/\+ (?:IPTV|TV)/i.test(title[1])?'Wi-Fi 6 Internet + IPTV':'Wi-Fi 6 Internet',eligibility:'new',taxBasis:'tax inclusive',basis:null,evidenceLine:i+priceIndex+3});
 }
 return rows;
}
function worldlinkRows(lines){
 const context=lines.findIndex(l=>/^TSC is included in Internet Service Charge\. VAT is extra\.$/i.test(l));
 if(context<0)return [];
 const start=lines.findIndex((l,i)=>i>context&&/^Plans that suit your needs$/i.test(l));
 if(start<0)return [];
 const rows=[];
 for(let i=start+1;i<lines.length-3;i++){
  if(/^Still can.t decide/i.test(lines[i]))break;
  const speed=/^(\d{1,5}) Mbps$/i.exec(lines[i]);
  if(!speed||lines[i+1]!=='Standard Offer')continue;
  const value=/^Rs\.\s+([\d,.]+)$/i.exec(lines[i+2]),term=/^for (\d+) Months?$/i.exec(lines[i+3]);
  if(!value||!term)return [];
  const price=amount(value[1]),months=Number(term[1]);
  if(price===null||Number(speed[1])<=0||months<1||months>120)return [];
  rows.push({provider:'WorldLink',speed:Number(speed[1]),months,amount:price,variant:'Standard Offer',eligibility:'unspecified',taxBasis:'VAT excluded',basis:'subscription',evidenceLine:i+3});
 }
 return rows;
}
function wifiRows(lines){
 const start=lines.findIndex(l=>l==='Plans');if(start<0)return [];
 const out=[];
 for(let i=start+1;i<lines.length;i++){
  if(/^Contact Address$/i.test(lines[i]))break;
  const term=/^(\d{1,5})\s*Mbps\s*\/\s*(\d{1,3})\s*Months?$/i.exec(lines[i]);if(!term)continue;
  const speed=Number(term[1]),months=Number(term[2]);if(speed<1||months<1||months>120)return [];
  const next=lines.findIndex((x,j)=>j>i&&(/^\d{1,5}\s*Mbps\s*\/\s*\d{1,3}\s*Months?$/i.test(x)||/^Contact Address$/i.test(x)));
  const card=lines.slice(i+1,Math.min(i+20,next<0?lines.length:next)).map((x,j)=>({x,line:i+j+2})).filter(x=>x.x&&x.x!=='##');
  const price=card.find(x=>/^Rs\.\s+[\d,.]+$/.test(x.x)),renew=card.find(x=>/^Renewal Charges\s*(?:\|\s*)?Rs\.\s+[\d,.]+$/i.test(x.x));
  const firstVAT=card.some(x=>/^including VAT\.?$/i.test(x.x)),renewVAT=card.some(x=>x.x.normalize('NFKC')==='बिना कुनै थप शुल्क (भ्याट सहित)'.normalize('NFKC'));
  const base={provider:'WiFi Nepal',speed,months,variant:'Advertised internet package'};
  if(price&&firstVAT&&!card.some(x=>/bonus/i.test(x.x))){const n=amount(price.x.replace(/^Rs\.\s+/,''));if(n===null)return [];out.push({...base,amount:n,eligibility:'unspecified',taxBasis:'tax inclusive',basis:null,evidenceLine:price.line})}
  if(renew&&renewVAT){const n=amount(renew.x.replace(/^Renewal Charges\s*(?:\|\s*)?Rs\.\s+/i,''));if(n===null)return [];out.push({...base,amount:n,eligibility:'renewal',taxBasis:'tax inclusive',basis:'subscription',evidenceLine:renew.line})}
 }
 return out;
}
function sajiloRows(lines){
 const start=lines.findIndex(l=>/^latest package & pricing$/i.test(l));if(start<0)return [];
 const rows=[];
 for(let i=start+1;i<lines.length;i++){
  if(/^See More Plans$/i.test(lines[i]))break;
  const title=/^(?:Standard )?(\d{1,5}) Mbps( with IPTV)? (\d{1,5}) Mbps( with IPTV)?$/i.exec(lines[i]);
  if(!title)continue;
  if(title[1]!==title[3]||Boolean(title[2])!==Boolean(title[4])||Number(title[1])<=0)return [];
  const j=lines.findIndex((l,k)=>k>i&&l);if(j<0||!/^Rs\s/i.test(lines[j]))return [];
  const line=lines[j],pattern=/Rs\s+([\d,.]+)\s+_\{\/(month|3 months|6 months|year)\}/gi;
  const matches=[...line.matchAll(pattern)];if(!matches.length||line.replace(pattern,'').trim())return [];
  const terms={month:1,'3 months':3,'6 months':6,year:12};
  for(const m of matches){const price=amount(m[1]);if(price===null)return [];rows.push({provider:'Sajilo Net',speed:Number(title[1]),months:terms[m[2].toLowerCase()],amount:price,variant:title[2]?'Standard Internet + IPTV':'Standard Internet',eligibility:'unspecified',taxBasis:null,basis:null,evidenceLine:j+1})}
  i=j;
 }
 return rows;
}
function nepaRows(lines){
 const heading=lines.findIndex(l=>/^Residential Plans$/i.test(l));if(heading<0)return [];
 const start=lines.findIndex((l,i)=>i>heading&&/^FiberHome Plan$/i.test(l));if(start<0||!lines.slice(heading+1,start).some(l=>/Prices are subject to 13% VAT\./i.test(l)))return [];
 const end=lines.findIndex((l,i)=>i>start&&/^One-time charges\b/i.test(l));if(end<0)return [];
 const rows=[];
 for(let i=start+1;i<end;i++){
  if(!/^FiberHome-(?:Elite|Pro|Max\+|Ultra)$/.test(lines[i]))continue;
  const card=lines.slice(i+1,end).map((v,j)=>({v,j:i+j+2})).filter(x=>x.v);
  const speed=/^(\d{1,5}) Mbps$/.exec(card[0]?.v||''),price=/^रू\s+([\d,.]+)\s*\/\s*year$/u.exec(card[1]?.v||'');
  if(!speed||Number(speed[1])<=0||!price||amount(price[1])===null)return [];
  rows.push({provider:'NepaLink',speed:Number(speed[1]),months:12,amount:amount(price[1]),variant:lines[i],eligibility:'unspecified',taxBasis:'VAT excluded',basis:'subscription',evidenceLine:card[1].j});
 }
 return rows;
}
function websurferRows(lines){
 const rows=[];
 const header=/^(\d{1,5}) Mbps Net only activation (Monthly|Quaterly|Quarterly|Yearly)$/i;
 const terms={monthly:1,quaterly:3,quarterly:3,yearly:12};
 for(let i=0;i<lines.length;i++){
  const h=header.exec(lines[i]);if(!h)continue;
  const end=lines.findIndex((l,j)=>j>i&&/^\d{1,5} Mbps\b.*(?:activation|Net only)/i.test(l));
  const block=lines.slice(i+1,end<0?undefined:end);
  const speed=Number(h[1]),months=terms[h[2].toLowerCase()];
  const tax=block.findIndex(l=>l==='Includes TSC and VAT');
  const now=block.findIndex(l=>l==='Price Now');
  if(tax<1||now<1||speed<1)continue;
  const price=amount((/^Rs\.\s*([\d,.]+)$/.exec(block[tax-1])||[])[1]||'');
  const current=amount((/^Rs\.\s*([\d,.]+)$/.exec(block[now-1])||[])[1]||'');
  const totals=block.map((l,j)=>({m:/^Total You Pay Rs\.\s*([\d,.]+) for (\d{1,5}) Mbps Net only activation (Monthly|Quaterly|Quarterly|Yearly)\. Includes everything\.$/i.exec(l),j})).filter(x=>x.m);
  if(price===null||price<=0||current!==price||totals.length!==1||!block.includes(speed+' Mbps'))continue;
  const {m,j}=totals[0];
  if(amount(m[1])!==price||Number(m[2])!==speed||terms[m[3].toLowerCase()]!==months)continue;
  rows.push({provider:'Websurfer',speed,months,amount:price,variant:'Net only activation',eligibility:'unspecified',taxBasis:'tax inclusive',basis:'new connection total',evidenceLine:i+j+2});
 }
 return rows;
}
// Classic Tech detail pages state a monthly rate but not a reliable term total.
// Restrict to inspected residential detail routes; do not infer billing or checkout cost.
function classicSource(url){
 try{const u=new URL(url);if(u.origin!=='https://classic.com.np'||u.username||u.password||u.search||u.hash)return null;
 const path=decodeURIComponent(u.pathname).replace(/\/$/,'');
 const known={'/छिटो-125mbps-12-months':[125,12],'/residential-internet/छिटो-125mbps-12-months':[125,12],'/residential-internet/तिब्र-200mbps-12-months':[200,12]};
 return known[path]||null;
 }catch{return null}
}
function classicRows(lines,expected){
 const start=lines.findIndex(l=>/^Plan Charges$/i.test(l));
 const end=lines.findIndex((l,i)=>i>start&&/^One Time Setup Charges$/i.test(l));
 const terms=lines.findIndex((l,i)=>i>end&&/^Terms and Conditions$/i.test(l));
 if(start<0||end<0||terms<0||!lines.slice(terms+1,terms+8).some(l=>/^(?:\d+\.\s*)?Above mentioned internet price is exclusive of 13% VAT\.?$/i.test(l)))return [];
 const fields=lines.slice(start+1,end);
 const collect=(pattern)=>fields.map((l,i)=>({match:pattern.exec(l),line:start+i+2})).filter(x=>x.match);
 const speeds=collect(/^Plan Speed\s*(?:\|\s*)?(\d{1,5})\s*Mbps$/i);
 const durations=collect(/^Subscription\s*(?:\|\s*)?(\d{1,3})\s*Months?$/i);
 const prices=collect(/^Plan Price\s*(?:\|\s*)?Rs\.\s*([\d,.]+)\s*\/\s*month$/i);
 if(speeds.length!==1||durations.length!==1||prices.length!==1)return [];
 const speed=Number(speeds[0].match[1]),months=Number(durations[0].match[1]),monthly=amount(prices[0].match[1]);
 if(speed!==expected[0]||months!==expected[1]||monthly===null||monthly<=0)return [];
 return [{provider:'Classic Tech',speed,months,amount:null,advertisedMonthlyRate:monthly,variant:'Residential Internet',eligibility:'unspecified',taxBasis:'VAT excluded',basis:null,evidenceLine:prices[0].line}];
}
export function extractCandidates({url,text,observedAt}={}){
 const result={source:url??null,observedAt:observedAt??null,contentHash:null,status:'invalid-input',candidates:[]};
 if(typeof text!=='string'||!text.trim()||Buffer.byteLength(text)>MAX_BYTES||typeof observedAt!=='string'||!Number.isFinite(Date.parse(observedAt)))return result;
 result.contentHash=createHash('sha256').update(text).digest('hex');
 const classic=classicSource(url);
 if(!classic&&!additionalSource(url)&&url!==VIANET_SOURCE&&url!==NT&&url!==CG&&url!==WL&&url!==WIFI&&url!==SAJILO&&url!==NEPA&&url!==WEB&&url!=='https://websurfer.com.np/home_package'&&url!=='https://nepalink.com.np/plans.html')return {...result,status:'unsupported-source'};
 const lines=text.split(/\r?\n/).map(l=>norm(l).replace(/^#{1,6}\s+/,''));
 const rows=additionalSource(url)?additionalRows(url,lines):url===VIANET_SOURCE?vianetRows(lines):classic?classicRows(lines,classic):(url===NT?ntRows:url===CG?cgRows:url===WL?worldlinkRows:url===WIFI?wifiRows:url===SAJILO?sajiloRows:url===WEB||url==='https://websurfer.com.np/home_package'?websurferRows:nepaRows)(lines);
 if(!rows.length)return {...result,status:'format-unrecognized'};
 const unique=new Map();
 for(const row of rows){
  const key=JSON.stringify([row.provider,row.speed,row.months,row.variant,row.eligibility,row.basis]);
  if(unique.has(key)&&unique.get(key).amount!==row.amount)return {...result,status:'ambiguous'};
  if(!unique.has(key))unique.set(key,row);
 }
 if(unique.size>1000)return {...result,status:'invalid-input'};
 return {...result,status:'review-required',candidates:[...unique.values()].map(row=>({...row,source:url,observedAt,evidenceHash:result.contentHash,status:'candidate',published:false,verifiedAt:null}))};
}
async function main(){
 const [url,file,observedAt]=process.argv.slice(2);
 if(!url||!file||!observedAt||process.argv.length!==5){console.error('Usage: npm run extract -- <exact-source-url> <local-text-file> <observation-ISO-date>');process.exitCode=2;return}
 const f=await open(file,'r');let text;
 try{const b=Buffer.alloc(MAX_BYTES+1);const {bytesRead}=await f.read(b,0,b.length,0);if(bytesRead>MAX_BYTES)throw Error('Input too large');text=b.subarray(0,bytesRead).toString('utf8')}finally{await f.close()}
 const result=extractCandidates({url,text,observedAt});
 const out=path.resolve('monitor-output');await mkdir(out,{recursive:true});
 const destination=path.join(out,'extraction-candidates.json');await writeFile(destination,JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({status:result.status,candidates:result.candidates.length,file:'monitor-output/extraction-candidates.json'}));
 if(result.status!=='review-required')process.exitCode=1;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(()=>{console.error('Extraction failed. No catalog changes made.');process.exitCode=1});
