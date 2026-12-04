// HTTP boundary for a restricted, read-only database query function.
const SQL = `select 'v'||r.id::text as id,i.name as isp,p.download_mbps as speed,p.variant,r.duration_months as months,r.amount_npr as price,r.eligibility,r.price_basis as basis,r.evidence_status as status,r.source_url as source,r.verified_at,r.snapshot_date as snapshot,r.notes as note,i.official_url as provider_source,i.coverage_leads as coverage,i.fup_notes as policy
from public.offer_revisions r join public.plans p on p.id=r.plan_id join public.isps i on i.id=p.isp_id
where r.published and r.evidence_status='verified' and r.verified_at is not null and r.amount_npr is not null and i.approved and (r.effective_from is null or r.effective_from<=now()) and (r.effective_until is null or r.effective_until>now())
order by r.id limit $1 offset $2`;
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
function json(body,status=200,extra={}){return new Response(JSON.stringify(body),{status,headers:{...headers,...extra}})}
const httpURL=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}};
const bound=(v,fallback,max)=>v!==null&&/^\d+$/.test(v)?Math.min(max,Number(v)):fallback;
export async function handleCatalog(request,query){
 if(request.method!=='GET')return json({error:'Method not allowed'},405,{Allow:'GET'});
 if(typeof query!=='function')return json({error:'Live catalog unavailable'},503);
 const url=new URL(request.url),limit=Math.max(1,bound(url.searchParams.get('limit'),100,100)),offset=bound(url.searchParams.get('offset'),0,10000);
 try{
  const rows=await query(SQL,[limit+1,offset]);
  if(!Array.isArray(rows))throw Error('Invalid database result');
  const offers=[],providers=new Map();
  for(const r of rows.slice(0,limit)){
   const price=Number(r.price),speed=Number(r.speed),months=Number(r.months),source=httpURL(r.source);
   if(r.status!=='verified'||!r.verified_at||r.price==null||!Number.isFinite(price)||price<0||!Number.isInteger(speed)||speed<=0||!Number.isInteger(months)||months<=0||!source||!/^v\d+$/.test(String(r.id)))continue;
   offers.push({id:String(r.id),isp:String(r.isp),speed,months,price,variant:String(r.variant),basis:String(r.basis),eligibility:String(r.eligibility),status:'verified',source,verified_at:String(r.verified_at),snapshot:r.snapshot??null,note:r.note??null});
   providers.set(String(r.isp),{name:String(r.isp),source:httpURL(r.provider_source)||source,coverage:r.coverage??null,policy:r.policy??null});
  }
  return json({source:'verified',offers,providers:[...providers.values()],nextOffset:rows.length>limit&&offset+limit<=10000?offset+limit:null},200,{'Cache-Control':'public, max-age=60, s-maxage=60'});
 }catch{return json({error:'Live catalog unavailable'},503)}
}
export function notFound(){return json({error:'Not found'},404)}
