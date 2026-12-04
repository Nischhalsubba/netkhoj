import Saved from '../saved.js';
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{...headers,...extra}});
const text=(v,max,min=1)=>typeof v==='string'&&v.trim().length>=min&&v.trim().length<=max?v.trim():null;
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
async function readBody(request){
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return null;
 const reader=request.body?.getReader();if(!reader)return null;let n=0;const chunks=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>150000){await reader.cancel();return null}chunks.push(value)}const bytes=new Uint8Array(n);let off=0;for(const c of chunks){bytes.set(c,off);off+=c.byteLength}const v=JSON.parse(new TextDecoder().decode(bytes));return v&&typeof v==='object'&&!Array.isArray(v)?v:null}catch{return null}finally{reader.releaseLock()}
}
export async function handleAccount(request,identity,query){
 if(!identity?.subject)return json({error:'Access denied'},403);
 const url=new URL(request.url),action=url.pathname.split('/').pop();
 const method=['profile','alerts'].includes(action)?'GET':['save','review','delete','alert-preference'].includes(action)?'POST':null;
 if(!method)return json({error:'Not found'},404);
 if(request.method!==method)return json({error:'Method not allowed'},405,{Allow:method});
 if(typeof query!=='function')return json({error:'Account storage unavailable'},503);
 if(method==='POST'&&(request.headers.get('origin')!==url.origin||request.headers.get('x-netkhoj-action')!=='account'||request.headers.get('sec-fetch-site')==='cross-site'))return json({error:'Cross-origin action denied'},403);
 try{
  const actor=identity.subject;
  if(action==='profile'){const rows=await query('select * from public.account_profile($1)',[actor]);const r=rows[0]||{revision:0,comparisons:[]};return json({revision:Number(r.revision),comparisons:Saved.parseSaved(JSON.stringify(r.comparisons))})}
  if(action==='alerts'){const rows=await query('select * from public.account_alert_state($1)',[actor]);const row=rows[0]||{enabled:false,notifications:[]};return json({enabled:row.enabled===true,notifications:(Array.isArray(row.notifications)?row.notifications:[]).map(n=>({id:String(n.id),provider:String(n.provider),old_price:Number(n.old_price),new_price:Number(n.new_price),created_at:n.created_at}))})}
  const b=await readBody(request);if(!b)return json({error:'Invalid request'},400);
  if(action==='alert-preference'){
   if(typeof b.enabled!=='boolean'||(b.enabled&&b.confirmed!==true))return json({error:'Explicit opt-in required'},400);
   const rows=await query('select * from public.account_set_alerts($1,$2)',[actor,b.enabled]);return json({enabled:rows[0]?.enabled===true});
  }
  if(action==='save'){
   if(!integer(b.revision,0,2147483646)||!Array.isArray(b.comparisons)||b.comparisons.length>20)return json({error:'Invalid comparison collection'},400);
   const normalized=Saved.parseSaved(JSON.stringify(b.comparisons));
   if(normalized.length!==b.comparisons.length)return json({error:'Invalid comparison collection'},400);
   const rows=await query('select * from public.account_save($1,$2,$3::jsonb)',[actor,b.revision,JSON.stringify(normalized)]);
   return rows.length?json({revision:Number(rows[0].revision)}):json({error:'Account changed; reload before saving'},409);
  }
  if(action==='delete'){
   if(b.confirmed!==true)return json({error:'Explicit deletion confirmation required'},400);
   await query('select public.account_delete($1)',[actor]);return json({deleted:true});
  }
  const provider=text(b.provider,160),comment=text(b.comment,1000,20);
  if(!provider||!comment||!integer(b.rating,1,5)||b.confirmed!==true)return json({error:'Confirm rating, experience and publication consent'},400);
  const rows=await query('select public.account_submit_review($1,$2,$3,$4) as id',[actor,provider,b.rating,comment]);
  return json({id:String(rows[0].id),status:'pending'},201);
 }catch{return json({error:'Request rejected or account service unavailable'},422)}
}
export async function handlePublicReviews(request,query){
 if(request.method!=='GET')return json({error:'Method not allowed'},405,{Allow:'GET'});
 const provider=text(new URL(request.url).searchParams.get('provider'),160);
 if(!provider)return json({error:'Provider required'},400);
 if(typeof query!=='function')return json({error:'Reviews unavailable'},503);
 try{const rows=await query('select * from public.public_provider_reviews($1)',[provider]);return json({reviews:rows.map(r=>({rating:Number(r.rating),comment:String(r.comment),published_at:r.published_at}))})}catch{return json({error:'Reviews unavailable'},503)}
}
export async function handleModeration(request,identity,query){
 if(!identity?.subject)return json({error:'Access denied'},403);
 if(typeof query!=='function')return json({error:'Moderation unavailable'},503);
 const u=new URL(request.url);
 if(u.pathname==='/api/admin/customer-reviews'&&request.method==='GET'){
  try{return json({reviews:await query('select * from public.admin_pending_reviews()',[])})}catch{return json({error:'Moderation unavailable'},503)}
 }
 if(u.pathname!=='/api/admin/customer-review-decision'||request.method!=='POST')return json({error:'Not found'},404);
 if(request.headers.get('origin')!==u.origin||request.headers.get('x-netkhoj-action')!=='review'||request.headers.get('sec-fetch-site')==='cross-site')return json({error:'Cross-origin action denied'},403);
 const b=await readBody(request);
 if(!b||typeof b.id!=='string'||!/^[1-9]\d{0,17}$/.test(b.id)||!integer(b.version,1,2147483646)||!['approved','rejected'].includes(b.decision)||b.confirmed!==true)return json({error:'Invalid moderation decision'},400);
 try{const rows=await query('select public.admin_moderate_review($1::bigint,$2,$3,$4) as changed',[b.id,b.version,b.decision,identity.subject]);return rows[0]?.changed===true?json({status:b.decision}):json({error:'Review changed; reload queue'},409)}catch{return json({error:'Moderation unavailable'},422)}
}
