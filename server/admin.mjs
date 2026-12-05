const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{...headers,...extra}});
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max?v.trim():null;
const https=v=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=2048?u.href:null}catch{return null}};
const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const amount=v=>num(v,0,9999999999.99)&&Math.abs(v*100-Math.round(v*100))<0.001;
const int=(v,min,max)=>Number.isInteger(v)&&num(v,min,max);
const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT/.test(v)&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():null;
async function body(request){
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return null;
 const reader=request.body?.getReader();if(!reader)return null;let size=0;const parts=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();return null}parts.push(value)}const bytes=new Uint8Array(size);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length}const obj=JSON.parse(new TextDecoder().decode(bytes));return obj&&typeof obj==='object'&&!Array.isArray(obj)?obj:null}catch{return null}
}
export async function handleAdmin(request,identity,query){
 if(!identity?.subject)return json({error:'Access denied'},403);
 const url=new URL(request.url),path=url.pathname;
 if(path==='/api/admin/session')return request.method==='GET'?json({email:identity.email}):json({error:'Method not allowed'},405,{Allow:'GET'});
 const expected=path==='/api/admin/offers'?'GET':['/api/admin/drafts','/api/admin/publish'].includes(path)?'POST':null;
 if(!expected)return json({error:'Not found'},404);
 if(request.method!==expected)return json({error:'Method not allowed'},405,{Allow:expected});
 if(typeof query!=='function')return json({error:'Admin database unavailable'},503);
 if(expected==='POST'&&(request.headers.get('origin')!==url.origin||request.headers.get('x-netkhoj-action')!=='review'||request.headers.get('sec-fetch-site')==='cross-site'))return json({error:'Cross-origin action denied'},403);
 try{
  if(expected==='GET'){
   const v=url.searchParams.get('offset')||'0',offset=/^\d+$/.test(v)?Math.min(10000,Number(v)):0;
   const rows=await query('select * from public.admin_list_offers($1,$2)',[51,offset]);
   return json({offers:rows.slice(0,50),nextOffset:rows.length>50&&offset<10000?offset+50:null});
  }
  const b=await body(request);if(!b)return json({error:'Invalid request'},400);
  if(path.endsWith('/drafts')){
   const name=text(b.provider,120),official=https(b.officialUrl),variant=text(b.variant,120),source=https(b.source),basis=text(b.basis,40),eligibility=text(b.eligibility,20),note=text(b.notes,1000);
   if(!name||!official||!variant||!source||!['subscription','new connection total'].includes(basis)||!['new','renewal','unspecified'].includes(eligibility)||!int(b.speed,1,100000)||!int(b.months,1,120)||(b.amount!==null&&!amount(b.amount))||!note)return json({error:'Invalid draft fields'},400);
   const rows=await query('select public.admin_create_draft($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) as id',[name,official,b.speed,variant,b.months,b.amount,eligibility,basis,source,note,identity.subject]);
   return json({id:String(rows[0].id)},201);
  }
  const seed=text(b.seedKey,100),source=https(b.source),verified=date(b.verifiedAt),expires=date(b.expiresAt),tax=text(b.taxBasis,200),note=text(b.notes,1000),now=Date.now();
  if(b.confirmed!==true||!seed||!source||!amount(b.amount)||!verified||Date.parse(verified)>now||Date.parse(verified)<now-30*86400000||(!expires||Date.parse(expires)<=now||Date.parse(expires)>Date.parse(verified)+30*86400000)||tax!=='tax inclusive'||!note)return json({error:'Confirm fresh evidence, eligibility, term, taxes and publication'},400);
  const rows=await query('select public.admin_publish_offer($1,$2,$3,$4,$5,$6,$7,$8) as id',[seed,b.amount,source,verified,expires,tax,identity.subject,note]);
  return json({id:String(rows[0].id)},201);
 }catch{return json({error:'Review rejected or database unavailable'},422)}
}
