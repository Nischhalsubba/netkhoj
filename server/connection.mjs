// Small, opt-in same-origin diagnostic. No database, external provider or persistence.
const MAX_UPLOAD=262144, DOWNLOAD=1048576;
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8',...extra}});
export async function handleConnection(request,env){
 if(env.NETKHOJ_CONNECTION_TEST!=='enabled')return json({error:'Connection test disabled'},503);
 const url=new URL(request.url),action=url.pathname.split('/').pop();
 if(!['ping','download','upload'].includes(action))return json({error:'Not found'},404);
 const method=action==='upload'?'POST':'GET';if(request.method!==method)return json({error:'Method not allowed'},405,{Allow:method});
 if(url.search)return json({error:'Parameters not supported'},400);
 if(request.headers.get('sec-fetch-site')==='cross-site')return json({error:'Cross-origin request denied'},403);
 if(action==='ping')return new Response(null,{status:204,headers});
 if(action==='download'){
  const bytes=new Uint8Array(DOWNLOAD);
  for(let offset=0;offset<bytes.length;offset+=65536)crypto.getRandomValues(bytes.subarray(offset,offset+65536));
  return new Response(bytes,{headers:{...headers,'Content-Type':'application/octet-stream','Content-Length':String(DOWNLOAD)}});
 }
 if(request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/octet-stream')return json({error:'Invalid origin or content type'},403);
 const length=request.headers.get('content-length');if(length!==null&&(!/^\d+$/.test(length)||Number(length)>MAX_UPLOAD))return json({error:'Transfer too large'},413);
 let total=0;const reader=request.body?.getReader();if(!reader)return json({error:'No transfer'},400);
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_UPLOAD){await reader.cancel();return json({error:'Transfer too large'},413)}}}catch{return json({error:'Transfer interrupted'},400)}finally{reader.releaseLock()}
 if(total!==MAX_UPLOAD)return json({error:'Incorrect transfer size'},400);
 return json({bytes:total});
}
