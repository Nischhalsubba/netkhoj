const districts=new Set(["Achham","Arghakhanchi","Baglung","Baitadi","Bajhang","Bajura","Banke","Bara","Bardiya","Bhaktapur","Bhojpur","Chitwan","Dadeldhura","Dailekh","Dang","Darchula","Dhading","Dhankuta","Dhanusha","Dolakha","Dolpa","Doti","Gorkha","Gulmi","Humla","Ilam","Jajarkot","Jhapa","Jumla","Kailali","Kalikot","Kanchanpur","Kapilbastu","Kaski","Kathmandu","Kavrepalanchok","Khotang","Lalitpur","Lamjung","Mahottari","Makwanpur","Manang","Morang","Mugu","Mustang","Myagdi","Nawalparasi East","Nawalparasi West","Nuwakot","Okhaldhunga","Pachthar","Palpa","Parbat","Parsa","Pyuthan","Ramechhap","Rasuwa","Rautahat","Rolpa","Rukum East","Rukum West","Rupandehi","Salyan","Sankhuwasabha","Saptari","Sarlahi","Sindhuli","Sindhupalchok","Siraha","Solukhumbu","Sunsari","Surkhet","Syangja","Tanahu","Taplejung","Terhathum","Udayapur"]);
const kinds=new Set(['coverage-question','service-available','outage']);
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow',...extra}});
async function read(request){
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return null;
 const reader=request.body?.getReader();if(!reader)return null;let n=0;const chunks=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>2048){await reader.cancel();return null}chunks.push(value)}const b=new Uint8Array(n);let o=0;for(const c of chunks){b.set(c,o);o+=c.length}const v=JSON.parse(new TextDecoder().decode(b));return v&&typeof v==='object'&&!Array.isArray(v)?v:null}catch{return null}finally{reader.releaseLock()}
}
const origin=(r,u,action)=>r.headers.get('origin')===u.origin&&r.headers.get('x-netkhoj-action')===action&&r.headers.get('sec-fetch-site')!=='cross-site';
export async function handleCommunity(request,{identity,query,enabled=false}={}){
 const u=new URL(request.url),path=u.pathname;
 if(!enabled)return json({error:'Community reporting not enabled'},503);
 const isPublic=path==='/api/community/summary',pending=path==='/api/admin/community-reports',decision=path==='/api/admin/community-decision',submit=path==='/api/account/community-report';
 if(!isPublic&&!pending&&!decision&&!submit)return json({error:'Not found'},404);
 const method=isPublic||pending?'GET':'POST';
 if(request.method!==method)return json({error:'Method not allowed'},405,{Allow:method});
 if(!isPublic&&!identity?.subject)return json({error:'Access denied'},403);
 if(typeof query!=='function')return json({error:'Community storage unavailable'},503);
 if(method==='POST'&&!origin(request,u,decision?'review':'account'))return json({error:'Cross-origin action denied'},403);
 try{
 if(isPublic){const district=u.searchParams.get('district');if(!districts.has(district))return json({error:'Select a district'},400);const rows=await query('select * from public.community_summary($1)',[district]);return json({windowDays:7,minimumAccounts:3,reports:rows.map(r=>({provider:String(r.provider),district:String(r.district),kind:String(r.kind),accounts:Number(r.accounts)}))});}
 if(pending){const rows=await query('select * from public.community_pending()',[]);return json({reports:rows.map(r=>({id:String(r.id),provider:String(r.provider),district:String(r.district),kind:String(r.kind),created_at:r.created_at}))});}
 const b=await read(request);
 if(!b||b.confirmed!==true)return json({error:'Explicit confirmation required'},400);
 if(submit){if(typeof b.provider!=='string'||b.provider.length<1||b.provider.length>160||!districts.has(b.district)||!kinds.has(b.kind))return json({error:'Invalid report fields'},400);const rows=await query('select public.community_submit($1,$2,$3,$4) as id',[identity.subject,b.provider,b.district,b.kind]);return json({id:String(rows[0].id),status:'pending'},201);}
 if(typeof b.id!=='string'||!/^[1-9]\d{0,17}$/.test(b.id)||!['approved','rejected'].includes(b.decision))return json({error:'Invalid decision'},400);
 const rows=await query('select public.community_decide($1,$2,$3) as accepted',[b.id,b.decision,identity.subject]);return rows[0]?.accepted===true?json({status:b.decision}):json({error:'Report already reviewed'},409);
 }catch{return json({error:'Report unavailable or rejected; check configuration, provider and daily limit'},422)}
}
