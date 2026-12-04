import { neon } from '@neondatabase/serverless';
import { handleCatalog, notFound } from './catalog.mjs';
import { authenticate } from './auth.mjs';
import { handleAdmin } from './admin.mjs';
function connection(url,role){try{const p=new URL(url);if(p.username!==role||!['postgres:','postgresql:'].includes(p.protocol)||!p.hostname.endsWith('.neon.tech')||!['require','verify-full','verify-ca'].includes(p.searchParams.get('sslmode')))return null;const sql=neon(url);return (statement,params)=>sql.query(statement,params)}catch{return null}}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path.startsWith('/api/admin/')){const identity=await authenticate(request,env);return handleAdmin(request,{identity,query:identity?connection(env.NETKHOJ_ADMIN_DATABASE_URL,'netkhoj_admin_app'):null});}
 if(path==='/admin'||path==='/admin/'||path==='/admin.html'||path==='/admin.js'||path==='/admin.css'){if(!await authenticate(request,env))return new Response('Administrator authentication required',{status:401,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});return env.ASSETS.fetch(request);}
 if(path==='/api/catalog'){
  const url=env.NETKHOJ_READ_DATABASE_URL;
  let query=null;
  if(url){try{const parsed=new URL(url);if(parsed.username==='netkhoj_app'&&['postgres:','postgresql:'].includes(parsed.protocol)&&parsed.hostname.endsWith('.neon.tech')&&['require','verify-full','verify-ca'].includes(parsed.searchParams.get('sslmode'))){const sql=neon(url);query=(statement,params)=>sql.query(statement,params)}}catch{}}
  return handleCatalog(request,query);
 }
 if(path.startsWith('/api/'))return notFound();
 return env.ASSETS.fetch(request);
}};
