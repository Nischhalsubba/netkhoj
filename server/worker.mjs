import { neon } from '@neondatabase/serverless';
import { handleCatalog, notFound } from './catalog.mjs';
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/catalog'){
  const url=env.NETKHOJ_READ_DATABASE_URL;
  let query=null;
  if(url){try{const parsed=new URL(url);if(parsed.username==='netkhoj_app'&&['postgres:','postgresql:'].includes(parsed.protocol)&&parsed.hostname.endsWith('.neon.tech')&&['require','verify-full','verify-ca'].includes(parsed.searchParams.get('sslmode'))){const sql=neon(url);query=(statement,params)=>sql.query(statement,params)}}catch{}}
  return handleCatalog(request,query);
 }
 if(path.startsWith('/api/'))return notFound();
 return env.ASSETS.fetch(request);
}};
