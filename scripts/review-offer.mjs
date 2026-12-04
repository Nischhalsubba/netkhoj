import fs from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';
const [path,flag]=process.argv.slice(2);
if(!path||![undefined,'--apply'].includes(flag)){console.error('Usage: node scripts/review-offer.mjs review.json [--apply]');process.exit(2)}
try{
 const r=JSON.parse(await fs.readFile(path,'utf8'));
 const required=['seedKey','source','verifiedAt','taxBasis','reviewer','notes'];
 if(required.some(k=>typeof r[k]!=='string'||!r[k].trim())||typeof r.amount!=='number'||!Number.isFinite(r.amount)||r.amount<0||new URL(r.source).protocol!=='https:'||!Number.isFinite(Date.parse(r.verifiedAt))||Date.parse(r.verifiedAt)>Date.now()||Date.parse(r.verifiedAt)<Date.now()-30*86400000||(r.taxBasis!=='tax inclusive'||!Number.isFinite(Date.parse(r.expiresAt))||Date.parse(r.expiresAt)<=Date.now()||Date.parse(r.expiresAt)>Date.parse(r.verifiedAt)+30*86400000))throw Error('Invalid review input');
 if(flag!=='--apply'){console.log('Validated review input for '+r.seedKey+'; dry run only. Confirm source, speed, term, eligibility, price basis and taxes before applying.');process.exit(0)}
 const url=process.env.DATABASE_URL_UNPOOLED;if(!url)throw Error('Missing private migration owner connection');
 const sql=neon(url);const rows=await sql.query('select public.publish_reviewed_offer($1,$2,$3,$4,$5,$6,$7,$8) as id',[r.seedKey,r.amount,r.source,r.verifiedAt,r.expiresAt??null,r.taxBasis,r.reviewer,r.notes]);
 console.log('Published reviewed revision '+rows[0].id);
}catch{console.error('Review rejected or database unavailable. Check input and authorization; no credentials printed.');process.exitCode=1}
