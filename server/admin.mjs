const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
const str=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max;
const url=v=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&v.length<=2048}catch{return false}};
const validPrice=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=9999999999.99&&Math.abs(v*100-Math.round(v*100))<0.0001;
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&Number.isFinite(Date.parse(v));
export function validDraft(d){
 return !!d&&str(d.provider,120)&&url(d.providerUrl)&&Number.isInteger(d.speed)&&d.speed>0&&d.speed<=100000&&str(d.variant,120)&&Number.isInteger(d.months)&&d.months>0&&d.months<=120&&['new','renewal'].includes(d.eligibility)&&['subscription','new connection total'].includes(d.basis)&&validPrice(d.amount)&&url(d.source);
}
export function validReview(d,now=Date.now()){
 return !!d&&typeof d.id==='string'&&/^[1-9]\d{0,17}$/.test(d.id)&&validPrice(d.amount)&&url(d.source)&&validDate(d.verifiedAt)&&Date.parse(d.verifiedAt)<=now&&Date.parse(d.verifiedAt)>=now-30*86400000&&validDate(d.expiresAt)&&Date.parse(d.expiresAt)>now&&Date.parse(d.expiresAt)<=Date.parse(d.verifiedAt)+30*86400000&&d.taxBasis==='tax inclusive'&&str(d.publicNote,500)&&d.confirmed===true;
}
export async function handleAdmin(request,{identity,query}){
 if(!identity?.sub)return json({error:'Administrator authentication required'},401);
 if(typeof query!=='function')return json({error:'Administration unavailable'},503);
 const u=new URL(request.url);
 if(request.method==='GET'&&u.pathname==='/api/admin/queue'){
  const offset=u.searchParams.get('offset')||'0';if(!/^\d{1,5}$/.test(offset)||Number(offset)>10000)return json({error:'Invalid offset'},400);
  try{const rows=await query('select * from public.admin_queue($1)',[Number(offset)]);return json({rows:rows.slice(0,100),nextOffset:rows.length>100?Number(offset)+100:null})}catch{return json({error:'Administration unavailable'},503)}
 }
 if(request.method!=='POST')return json({error:'Not found'},404);
 if(request.headers.get('origin')!==u.origin||request.headers.get('sec-fetch-site')==='cross-site'||!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return json({error:'Invalid request origin or content type'},403);
 let body;try{
  const reader=request.body?.getReader();if(!reader)return json({error:'Missing body'},400);
  let bytes=0,chunks=[];while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>16000){await reader.cancel();return json({error:'Request too large'},413)}chunks.push(value)}
  const raw=new Uint8Array(bytes);let at=0;for(const c of chunks){raw.set(c,at);at+=c.length}body=JSON.parse(new TextDecoder().decode(raw));
 }catch{return json({error:'Invalid JSON'},400)}
 try{
  if(u.pathname==='/api/admin/draft'){
   if(!validDraft(body))return json({error:'Invalid draft'},400);
   const b=body,rows=await query('select public.admin_create_draft($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) as id',[crypto.randomUUID(),b.provider.trim(),b.providerUrl,b.speed,b.variant.trim(),b.months,b.eligibility,b.basis,b.amount,b.source,identity.sub]);return json({id:String(rows[0].id),status:'draft'},201);
  }
  if(u.pathname==='/api/admin/publish'){
   if(!validReview(body))return json({error:'Invalid review evidence or confirmation'},400);
   const b=body,rows=await query('select public.admin_publish($1,$2,$3,$4,$5,$6,$7,$8) as id',[b.id,b.amount,b.source,b.verifiedAt,b.expiresAt,b.taxBasis,identity.sub,b.publicNote.trim()]);return json({id:String(rows[0].id),status:'verified'},201);
  }
  return json({error:'Not found'},404);
 }catch{return json({error:'Operation rejected or database unavailable'},409)}
}
