import {createHash} from 'node:crypto';
import {extractCandidates} from './extract-candidates.mjs';
import {extractHtmlCandidates} from './html-candidates.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const day=86400000;
function approved(entry,allowedUrls,now){try{const u=new URL(entry.url),review=Date.parse(entry.reviewedOn);return entry.approved===true&&allowedUrls.has(entry.url)&&u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&u.hostname.includes('.')&&Number.isFinite(review)&&review<=now.getTime()&&now.getTime()-review<=90*day}catch{return false}}
async function contentHash(response,maxBytes){
 if(!response.ok||!/^text\/(html|plain)(?:;|$)/i.test(response.headers.get('content-type')||''))throw Error('Unsupported response');
 const reader=response.body?.getReader();if(!reader)throw Error('No response body');
 const hash=createHash('sha256'),isPlain=/^text\/plain(?:;|$)/i.test(response.headers.get('content-type')||''),decoder=new TextDecoder('utf-8',{fatal:true});let total=0,text='';
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw Error('Response too large')}hash.update(value);if(decoder)text+=decoder.decode(value,{stream:true})}}
 finally{reader.releaseLock()}
 if(!total)throw Error('Empty response');
 return {hash:hash.digest('hex'),text:text+decoder.decode(),kind:isPlain?'plain':'html'};
}
export async function monitorSources(entries,previous={},options={}){
 const {allowedUrls=new Set(),now=new Date(),fetchPage=fetch,maxBytes=1048576,delayMs=0}=options;
 const baseline={...previous},results=[],seen=new Set();
 for(const entry of entries.slice(0,100)){
  if(seen.has(entry.url))continue;seen.add(entry.url);
  const result={provider:entry.provider,url:entry.url,observedAt:now.toISOString(),reviewRequired:false};
  if(!approved(entry,allowedUrls,now)){results.push({...result,status:'not-approved'});continue}
  try{
   if(delayMs>0)await new Promise(resolve=>setTimeout(resolve,delayMs));
   const response=await fetchPage(entry.url,{redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'NetKhojSourceMonitor/1.0 (manual research review)','Accept':'text/html,text/plain'}});
   const observed=await contentHash(response,maxBytes),hash=observed.hash,old=previous[entry.url]?.hash;
   if(observed.text!==null&&hash!==old){try{const extracted=observed.kind==='html'?extractHtmlCandidates({url:entry.url,html:observed.text,observedAt:result.observedAt}):extractCandidates({url:entry.url,text:observed.text,observedAt:result.observedAt});result.extraction={status:extracted.status,kind:observed.kind,rawResponseHash:hash,candidates:extracted.candidates};}catch{result.extraction={status:'extraction-failed',candidates:[]}}}
   if(!old){baseline[entry.url]={hash,observedAt:result.observedAt};results.push({...result,status:'baseline',observedHash:hash})}
   else if(hash===old){results.push({...result,status:'unchanged',observedHash:hash})}
   else{results.push({...result,status:'changed',reviewRequired:true,previousHash:old,observedHash:hash})}
  }catch{results.push({...result,status:'unavailable',reviewRequired:true})}
 }
 return {results,baseline};
}
export function acceptObservation(prior,obs,review){
 if(!prior||typeof prior!=='object'||Array.isArray(prior)||!obs||!review||review.confirmed!==true||!['changed','baseline'].includes(obs.status))throw Error('Explicit review of a successful observation required');
 const u=new URL(obs.url);if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('Invalid source');
 const hash=/^[a-f0-9]{64}$/;
 const observed=Date.parse(obs.observedAt),reviewed=Date.parse(review.reviewedAt);
 if(!hash.test(obs.observedHash||'')||![observed,reviewed].every(Number.isFinite)||reviewed<observed||reviewed-observed>90*day)throw Error('Invalid observation evidence');
 const existing=prior[obs.url];
 if(obs.status==='changed'&&(!existing||existing.hash!==obs.previousHash||!hash.test(existing.hash)||!Number.isFinite(Date.parse(existing.observedAt))||Date.parse(existing.observedAt)>observed))throw Error('Baseline changed; review again');
 if(obs.status==='baseline'&&existing)throw Error('Baseline already exists');
 return {...prior,[obs.url]:{hash:obs.observedHash,observedAt:obs.observedAt}};
}
async function main(){
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
 const read=async file=>JSON.parse(await readFile(path.join(root,file),'utf8'));
 const [data,entries,prior,refresh,reconciled]=await Promise.all([read('data.json'),read('monitor/sources.json'),read('monitor/baseline.json'),read('research/district-refresh-2026-12-09.json'),read('research/reconciled-tariffs-2026-12-08.json')]);
 const urls=new Set([...data.providers,...data.offers,...(refresh.additionalProviders||[]),...(reconciled.researchProviders||[])].map(x=>x.source).filter(x=>typeof x==='string'));for(const url of ['https://nta.gov.np/license','https://nta.gov.np/mispdf','https://www.nta.gov.np/content/approved-tarrif-list-of-isp'])urls.add(url);
 const r=await monitorSources(entries,prior,{allowedUrls:urls,delayMs:1000});
 const report={generatedAt:new Date().toISOString(),notice:'Content observations and review-only candidate extraction from supported plain-text or static HTML formats. No JavaScript execution, verification or publication. Changed/unavailable pages require human review.',...r};
 const out=path.join(root,'monitor-output');await mkdir(out,{recursive:true});await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 const counts={};for(const x of r.results)counts[x.status]=(counts[x.status]||0)+1;
 console.log(JSON.stringify({sources:r.results.length,counts,report:'monitor-output/report.json'}));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(()=>{console.error('Source monitor failed; no prices modified.');process.exitCode=1});
