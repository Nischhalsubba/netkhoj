import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {acceptObservation} from './monitor.mjs';
async function main(){
 const [file,url,hash,flag]=process.argv.slice(2);
 if(!file||!url||!/^[a-f0-9]{64}$/.test(hash||'')||flag!=='--reviewed-content'||process.argv.length!==6)throw Error('Usage: node scripts/review-source.mjs <report.json> <exact-source-url> <observed-sha256> --reviewed-content');
 const report=JSON.parse(await readFile(file,'utf8')),prior=JSON.parse(await readFile('monitor/baseline.json','utf8')),manifest=JSON.parse(await readFile('monitor/sources.json','utf8'));
 const sources=manifest.filter(s=>s.url===url&&s.approved===true);
 const now=new Date(),reviewed=Date.parse(sources[0]?.reviewedOn);
 if(sources.length!==1||!Number.isFinite(reviewed)||reviewed>now.getTime()||now.getTime()-reviewed>90*86400000)throw Error('Source approval missing or expired');
 const matches=report.results.filter(o=>o.url===url&&o.observedHash===hash);
 if(matches.length!==1)throw Error('Exact observation not found');
 const observed=Date.parse(matches[0].observedAt);if(!Number.isFinite(observed)||observed>now.getTime()||now.getTime()-observed>7*86400000)throw Error('Observation is stale');
 const updated=acceptObservation(prior,matches[0],{confirmed:true,reviewedAt:now.toISOString()});
 await mkdir('monitor-output',{recursive:true});await writeFile(path.join('monitor-output','reviewed-baseline.json'),JSON.stringify(updated,null,2)+'\n');
 console.log('Reviewed baseline candidate written; inspect and commit through normal review. No price publication.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
